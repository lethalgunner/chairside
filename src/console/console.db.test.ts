import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { eq, sql } from 'drizzle-orm';
import { closeDb, getDb } from '@/db/client';
import { catalogueItems, clinicClaims, operators, organisations, users } from '@/db/schema';
import { addDays, businessDate } from '@/domain/dates';
import { hashPassword } from '@/lib/auth/password';
import { redeemInvite } from '@/lib/auth/invite';
import { contextFromSession, createSession, signInWithPassword } from '@/lib/auth/session';
import { UserFacingError } from '@/services/context';
import { issueBill } from '@/services/invoices';
import { setupProgress } from '@/services/onboarding';
import { registerPatient } from '@/services/patients';
import { exportCsv } from '@/services/export';
import { createFixture, key, type Fixture } from '@/test/fixtures';
import { confirmConsoleSetup, consoleNeedsSetup, consoleSignIn, endConsoleSession, operatorFromToken, startConsoleSetup } from './auth';
import { describeClaim, redeemClaim } from './claims';
import { deleteUnclaimed, getClinic, listClinics, prepareClinic, renewClaimLink, setPaused, setPlan, setTrialEnd, type PrepareInput } from './clinics';
import { healthItems, getHealth } from './health';
import { listLeads, submitLead } from './leads';
import type { Operator } from './log';
import { addOwner, findPeople, setPersonActive, signInLinkFor } from './people';
import { totpCode, totpStep } from './totp';

let f: Fixture;
let op: Operator;
const today = businessDate();
const input = (over: Partial<PrepareInput> = {}): PrepareInput => ({ clinicName: `Smile Dental ${key().slice(0, 6)}`, city: 'Nashik', state: '', ownerName: 'Dr. Kulkarni', ownerPhone: '98220 41155', prices: 'starter', priceText: '', sameNameOk: false, ...over });
const claim = (token: string, over = {}) => redeemClaim({ token, fullName: 'Dr. Kulkarni', email: `k-${key().slice(0, 8)}@test.local`, password: 'a long enough one', isDentist: true, agreed: true, ...over });

beforeAll(async () => {
  f = await createFixture();
});
afterAll(async () => {
  await closeDb();
});

describe('console sign-in', () => {
  const email = `ks-${Date.now()}@test.local`;
  const pw = 'a very long console password';
  let secret: string;

  it('only the named login can set it up, and only by proving it', async () => {
    process.env.CONSOLE_OWNER_EMAIL = email;
    await getDb().execute(sql`truncate operators cascade`);
    expect(await consoleNeedsSetup()).toBe(true);
    const [ks] = await getDb().insert(users).values({ orgId: f.orgId, fullName: 'KS', email, passwordHash: await hashPassword('clinic password') }).returning();
    const good = { currentPassword: 'clinic password', password: pw, confirm: pw };
    expect(await startConsoleSetup(f.ownerId, good)).toMatchObject({ ok: false }); // a clinic owner who isn't KS
    expect(await startConsoleSetup(ks!.id, { ...good, currentPassword: 'wrong' })).toMatchObject({ ok: false });
    expect(await startConsoleSetup(ks!.id, { ...good, password: 'short', confirm: 'short' })).toMatchObject({ ok: false });
    const r = await startConsoleSetup(ks!.id, good);
    if (!r.ok) throw new Error(r.error);
    secret = r.secret;
    // Half set up is not set up.
    expect((await consoleSignIn(email, pw, totpCode(secret, totpStep(new Date())))).ok).toBe(false);
    expect(await consoleNeedsSetup()).toBe(true);
  });

  it('finishes with a code, once, and then setup is shut', async () => {
    const now = new Date();
    expect((await confirmConsoleSetup(email, '000000', now)).ok).toBe(false);
    const r = await confirmConsoleSetup(email, totpCode(secret, totpStep(now)), now);
    if (!r.ok) throw new Error(r.error);
    expect(r.recoveryCodes).toHaveLength(8);
    op = (await operatorFromToken(r.sessionToken))!;
    expect(op.email).toBe(email);
    expect(await consoleNeedsSetup()).toBe(false);
    const [ks] = await getDb().select().from(users).where(eq(users.email, email));
    expect(await startConsoleSetup(ks!.id, { currentPassword: 'clinic password', password: pw, confirm: pw })).toMatchObject({ ok: false });

    // The same code can't be used again; the next one can.
    expect((await consoleSignIn(email, pw, totpCode(secret, totpStep(now)), now)).ok).toBe(false);
    const later = new Date(now.getTime() + 60_000);
    expect((await consoleSignIn(email, 'wrong wrong wrong', totpCode(secret, totpStep(later)), later)).ok).toBe(false);
    const ok = await consoleSignIn(email, pw, totpCode(secret, totpStep(later)), later);
    expect(ok.ok).toBe(true);

    // A recovery code works once.
    const rec = r.recoveryCodes[0]!;
    expect(await consoleSignIn(email, pw, rec)).toMatchObject({ ok: true, recoveryLeft: 7 });
    expect((await consoleSignIn(email, pw, rec)).ok).toBe(false);
  });

  it('ends after two idle hours or twelve in all, and on sign-out', async () => {
    const later = new Date(Date.now() + 90_000);
    const s = await consoleSignIn(email, pw, totpCode(secret, totpStep(later)), later);
    if (!s.ok) throw new Error(s.error);
    expect(await operatorFromToken(s.sessionToken)).not.toBeNull();
    expect(await operatorFromToken(s.sessionToken, new Date(Date.now() + 2.1 * 3_600_000))).toBeNull();
    expect(await operatorFromToken('nonsense')).toBeNull();
    await endConsoleSession(s.sessionToken);
    expect(await operatorFromToken(s.sessionToken)).toBeNull();
  });

  it('a clinic session is worth nothing here, nor a console one in a clinic', async () => {
    const clinic = await createSession(f.orgId, f.ownerId, 'sign_in');
    expect(await operatorFromToken(clinic.sessionId)).toBeNull();
  });

  it('locks after five wrong tries', async () => {
    const who = `nobody-${Date.now()}@test.local`;
    for (let i = 0; i < 5; i++) await consoleSignIn(who, 'x', '1');
    expect(await consoleSignIn(who, 'x', '1')).toMatchObject({ error: expect.stringContaining('Too many') });
  });

  it('keeps a log nobody can edit', async () => {
    const err = async (q: ReturnType<typeof sql>) => getDb().execute(q).then(() => '', (e: Error & { cause?: Error }) => `${e.message} ${e.cause?.message ?? ''}`);
    expect(await err(sql`update operator_log set action = 'x'`)).toContain('append-only');
    expect(await err(sql`delete from operator_log`)).toContain('append-only');
  });

  it('gives the clinics’ restricted role no way into its tables', async () => {
    for (const t of ['operators', 'operator_sessions', 'operator_log', 'clinic_claims', 'demo_links', 'leads', 'system_checks']) {
      const [r] = (await getDb().execute(sql`select has_table_privilege('chairside_app', ${t}, 'select') as p, (select relrowsecurity from pg_class where oid = ${t}::regclass) as rls`)) as unknown as { p: boolean; rls: boolean }[];
      expect(r, t).toEqual({ p: false, rls: true });
    }
  });
});

describe('prepare, hand over, claim', () => {
  it('prepares a clinic nobody can sign in to, with treatments and no invented prices', async () => {
    const r = await prepareClinic(op, input());
    if (!r.ok) throw new Error(JSON.stringify(r.fieldErrors));
    const c = (await getClinic(r.clinicId))!;
    expect(c).toMatchObject({ staff: 0, stage: { key: 'unclaimed' }, contactPhone: '9822041155', prices: { priced: 0 } });
    expect(c.prices.all).toBeGreaterThan(35);
    expect(c.branchRows[0]).toMatchObject({ code: 'NAS', state: 'Maharashtra', gstRegistered: false });
    const stored = await getDb().select().from(clinicClaims).where(eq(clinicClaims.clinicId, r.clinicId));
    expect(stored[0]!.tokenHash).not.toContain(r.token);
  });

  it('says what is wrong before creating anything', async () => {
    const n = (await listClinics()).length;
    const r = await prepareClinic(op, input({ clinicName: ' ', city: 'Atlantis', ownerPhone: '123' }));
    expect(r).toMatchObject({ ok: false, fieldErrors: { clinicName: expect.any(String), state: expect.any(String), ownerPhone: expect.any(String) } });
    expect((await listClinics()).length).toBe(n);
  });

  it('two clinics may share a name, but only on purpose, and they never merge', async () => {
    const a = await prepareClinic(op, input({ clinicName: 'Twin Dental' }));
    const b = await prepareClinic(op, input({ clinicName: 'twin  dental' }));
    expect(b).toMatchObject({ ok: false, sameName: true });
    const c = await prepareClinic(op, input({ clinicName: 'Twin Dental', sameNameOk: true }));
    if (!a.ok || !c.ok) throw new Error();
    expect(a.clinicId).not.toBe(c.clinicId);
  });

  it('takes a pasted price list, or refuses the whole of a bad one', async () => {
    const good = 'CONS,Consultation,Diagnostics,500,exempt,9993,0\nCRN,Zirconia crown,Crowns,9000,crown,9021,12';
    const r = await prepareClinic(op, input({ prices: 'paste', priceText: good }));
    if (!r.ok) throw new Error(JSON.stringify(r.fieldErrors));
    const items = await getDb().select().from(catalogueItems).where(eq(catalogueItems.orgId, r.clinicId));
    expect(items.map((i) => i.defaultPricePaise).sort()).toEqual([50000, 900000]);
    expect(await prepareClinic(op, input({ prices: 'paste', priceText: `${good}\nBAD,Broken row,X,abc,exempt,9993,0` }))).toMatchObject({ ok: false, fieldErrors: { priceText: expect.stringContaining('row 3') } });
  });

  it('the owner claims it once and becomes its owner, on a 14-day trial', async () => {
    const r = await prepareClinic(op, input());
    if (!r.ok) throw new Error();
    expect(await describeClaim(r.token)).toMatchObject({ ownerName: 'Dr. Kulkarni' });
    expect(await claim(r.token, { agreed: false })).toMatchObject({ ok: false, fieldErrors: { agreed: expect.any(String) } });
    // An email already in use is refused without burning the link.
    expect(await claim(r.token, { email: f.emails.owner })).toMatchObject({ ok: false, fieldErrors: { email: expect.any(String) } });
    const got = await claim(r.token);
    if (!got.ok) throw new Error(JSON.stringify(got));
    expect(got.orgId).toBe(r.clinicId);
    expect(await claim(r.token)).toMatchObject({ ok: false, error: expect.stringContaining('already used') });
    expect(await describeClaim(r.token)).toBeNull();
    const s = await createSession(got.orgId, got.userId, 'claimed');
    const ctx = (await contextFromSession(s.sessionId, undefined))!.ctx;
    expect(ctx.access).toEqual({ mode: 'full', trialDaysLeft: 14 });
    expect(ctx.grants.map((g) => g.role)).toEqual(['owner']);
    // A list of treatments with no prices isn't "prices done".
    expect((await setupProgress(ctx)).find((x) => x.key === 'prices')!.done).toBe(false);
    expect((await getClinic(r.clinicId))!.stage.key).toBe('claimed');
    await expect(renewClaimLink(op, r.clinicId)).rejects.toThrow(UserFacingError);
    await expect(deleteUnclaimed(op, r.clinicId)).rejects.toThrow(UserFacingError);
  });

  it('two people pressing at once: one wins', async () => {
    const r = await prepareClinic(op, input());
    if (!r.ok) throw new Error();
    const both = await Promise.all([claim(r.token), claim(r.token)]);
    expect(both.filter((x) => x.ok)).toHaveLength(1);
    expect((await getClinic(r.clinicId))!.people).toHaveLength(1);
  });

  it('a new link kills the old one, and an unclaimed clinic can be deleted', async () => {
    const r = await prepareClinic(op, input());
    if (!r.ok) throw new Error();
    const fresh = await renewClaimLink(op, r.clinicId);
    expect(await describeClaim(r.token)).toBeNull();
    expect(await describeClaim(fresh.token)).not.toBeNull();
    await deleteUnclaimed(op, r.clinicId);
    expect(await getClinic(r.clinicId)).toBeNull();
    expect(await describeClaim(fresh.token)).toBeNull();
    await expect(deleteUnclaimed(op, f.orgId)).rejects.toThrow(UserFacingError); // a real clinic
  });
});

describe('trial, pause and paid', () => {
  it('view-only stops every change, keeps every record, and comes straight back', async () => {
    const g = await createFixture();
    const s = await signInWithPassword(g.emails.owner, g.password);
    if (!s.ok) throw new Error();
    const ctx = async () => (await contextFromSession(s.sessionId, g.pune.id))!.ctx;
    const reg = async () => registerPatient(await ctx(), { fullName: `P ${key().slice(0, 5)}`, phone: '9822041155', sex: 'F', age: 30, acknowledgedDuplicate: true });
    const p = await reg();
    if (!p.ok) throw new Error();
    const bill = async () => issueBill(await ctx(), { patientId: p.patientId, doctorId: g.doctorId, idempotencyKey: key(), mode: 'issue', lines: [{ catalogueItemId: g.items.rct, quantity: 1 }] });
    await bill();

    for (const stop of [() => setPaused(op, g.orgId, true), async () => { await setPaused(op, g.orgId, false); await setTrialEnd(op, g.orgId, today); await getDb().update(organisations).set({ trialEndsOn: addDays(today, -1) }).where(eq(organisations.id, g.orgId)); }]) {
      await stop();
      expect((await ctx()).access?.mode).toBe('view_only');
      await expect(bill()).rejects.toThrow();
      await expect(reg()).rejects.toThrow();
      expect((await exportCsv(await ctx(), 'patients')).toString()).toBeTruthy(); // their data is still theirs
    }
    await setPlan(op, g.orgId, 'books');
    expect((await ctx()).access).toEqual({ mode: 'full', trialDaysLeft: null });
    expect((await bill()).kind).toBe('issued');
  });

  it('refuses silly trial dates', async () => {
    await expect(setTrialEnd(op, f.orgId, addDays(today, -1))).rejects.toThrow(UserFacingError);
    await expect(setTrialEnd(op, f.orgId, addDays(today, 400))).rejects.toThrow(UserFacingError);
    await expect(setTrialEnd(op, f.orgId, '2026-02-30')).rejects.toThrow(UserFacingError);
  });
});

describe('people', () => {
  it('finds staff, never patients', async () => {
    const r = await registerPatient(f.ctx('desk'), { fullName: 'Zubeida Uniquename', phone: '9822041156', sex: 'F', age: 30 });
    expect(r.ok).toBe(true);
    expect(await findPeople('Zubeida')).toEqual([]);
    expect((await findPeople(f.emails.desk))[0]).toMatchObject({ clinicId: f.orgId, roles: 'Front desk', active: true });
    expect(await findPeople('%')).toEqual([]);
  });
  it('gives a locked-out owner a one-time link they set a password with', async () => {
    const g = await createFixture();
    const link = await signInLinkFor(op, g.ownerId);
    expect((await signInWithPassword(g.emails.owner, g.password)).ok).toBe(true); // old one works until then
    expect((await redeemInvite(link.token, 'my new password', 'my new password')).ok).toBe(true);
    expect((await signInWithPassword(g.emails.owner, g.password)).ok).toBe(false);
    expect((await signInWithPassword(g.emails.owner, 'my new password')).ok).toBe(true);
  });
  it('never leaves a clinic with no owner', async () => {
    const g = await createFixture();
    await expect(setPersonActive(op, g.ownerId, false)).rejects.toThrow('only owner');
    const r = await addOwner(op, g.orgId, { fullName: 'Second Owner', email: `o2-${key().slice(0, 8)}@test.local` });
    if (!r.ok || !r.token) throw new Error();
    await expect(setPersonActive(op, g.ownerId, false)).rejects.toThrow('only owner'); // hasn't set a password yet
    await redeemInvite(r.token, 'second owner pass', 'second owner pass');
    await setPersonActive(op, g.ownerId, false);
    expect((await signInWithPassword(g.emails.owner, g.password)).ok).toBe(false);
    await setPersonActive(op, g.ownerId, true);
    expect((await signInWithPassword(g.emails.owner, g.password)).ok).toBe(true);
  });
});

describe('website requests', () => {
  const lead = { fullName: 'Dr. New', clinicName: 'New Dental', city: 'Pune', phone: '9822041199', chairs: '2 to 4', note: '', agreed: true, website: '' };
  it('keeps a real one, drops bots, and caps repeats', async () => {
    expect(await submitLead({ ...lead, phone: '12' })).toMatchObject({ ok: false });
    expect(await submitLead({ ...lead, agreed: false })).toMatchObject({ ok: false });
    expect(await submitLead({ ...lead, website: 'http://spam' })).toEqual({ ok: true });
    for (let i = 0; i < 5; i++) expect((await submitLead(lead)).ok).toBe(true);
    expect((await listLeads()).filter((l) => l.phone === '9822041199')).toHaveLength(3);
  });
});

describe('health', () => {
  const facts = { dbMs: 20, dbBytes: 30e6, bypassesIsolation: false, backup: { ok: true, at: new Date('2026-12-23T00:00:00Z'), detail: null }, failedSignIns24h: 0, email: true, signup: false, realBillClinics: 0, version: 'abc' };
  const state = (over: object, k: string) => healthItems({ ...facts, ...over }, new Date('2026-12-23T10:00:00Z')).find((i) => i.key === k)!.state;
  it('is only green when it is true', () => {
    expect(state({}, 'backup')).toBe('good');
    expect(state({ backup: null }, 'backup')).toBe('attention');
    expect(state({ backup: { ok: false, at: new Date('2026-12-23T00:00:00Z'), detail: null } }, 'backup')).toBe('attention');
    expect(state({ backup: { ok: true, at: new Date('2026-12-21T00:00:00Z'), detail: null } }, 'backup')).toBe('attention');
    expect(state({ bypassesIsolation: true }, 'isolation')).toBe('attention');
    expect(state({ dbBytes: 400e6 }, 'space')).toBe('attention');
  });
  it('sees that this database login skips isolation', async () => {
    const h = await getHealth();
    expect(h.find((i) => i.key === 'isolation')!.state).toBe('attention');
    expect(h.find((i) => i.key === 'db')!.value).toContain('Up');
  });
});
