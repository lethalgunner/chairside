import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { eq, sql } from 'drizzle-orm';
import { closeDb, getDb } from '@/db/client';
import { branches, invoices, organisations, sessions } from '@/db/schema';
import { showWorkspaceId } from '@/domain/workspace';
import { createSession, contextFromSession, signInWithPassword } from '@/lib/auth/session';
import { createFixture, key, type Fixture } from '@/test/fixtures';
import { changeOwnPassword, myAccount } from './account';
import { listActivity } from './activity';
import { backToTestBills, billsStatus, switchToRealBills } from './bill-series';
import { createBranch, updateBranchDetails } from './branches';
import { ForbiddenError, UserFacingError } from './context';
import { findOrg } from './find-org';
import { countInvoices, getInvoice, issueBill, listInvoices, voidInvoice } from './invoices';
import { updatePatient, registerPatient } from './patients';
import { getPlan } from './plan';
import { getReceipt, recordReceipt } from './receipts';

let f: Fixture;
let pid: string;
const YES = { onlyHere: true, caSeen: true };
const kanpur = () => f.ctx('owner', f.kanpur.id);
const bill = async () => {
  const r = await issueBill(kanpur(), { patientId: pid, doctorId: f.ownerProviderId, idempotencyKey: key(), mode: 'issue', lines: [{ catalogueItemId: f.items.rct, quantity: 1 }] });
  if (r.kind !== 'issued') throw new Error('not issued');
  return r;
};

beforeAll(async () => {
  f = await createFixture();
  const p = await registerPatient(kanpur(), { fullName: 'Asha Testpatient', phone: '9822041166', sex: 'F', age: 40 });
  if (!p.ok) throw new Error('not registered');
  pid = p.patientId;
});
afterAll(closeDb);

describe('workspace ID', () => {
  it('is given by the database, is unique, and can never change', async () => {
    const [o] = await getDb().select().from(organisations).where(eq(organisations.id, f.orgId));
    expect(showWorkspaceId(o!.workspaceCode!)).toMatch(/^CS-\d{3}-\d{3}$/);
    await expect(getDb().execute(sql`update organisations set workspace_code = '111111' where id = ${f.orgId}`)).rejects.toThrow();
    await getDb().execute(sql`update organisations set name = name || ' 2' where id = ${f.orgId}`);
    expect((await getPlan(f.ctx('owner'))).workspaceCode).toBe(o!.workspaceCode);
  });

  it('finds a clinic for the admin scripts, and refuses to guess between two with one name', async () => {
    const [a] = await getDb().insert(organisations).values({ name: 'Twin Dental' }).returning();
    const [b] = await getDb().insert(organisations).values({ name: 'Twin Dental' }).returning();
    await expect(findOrg(getDb(), 'Twin Dental')).rejects.toThrow(showWorkspaceId(a!.workspaceCode!));
    expect((await findOrg(getDb(), showWorkspaceId(b!.workspaceCode!)))?.id).toBe(b!.id);
    const wrong = `${b!.workspaceCode!.slice(0, 5)}${(Number(b!.workspaceCode![5]) + 1) % 10}`;
    await expect(findOrg(getDb(), wrong)).rejects.toThrow('Check the digits');
    expect(await findOrg(getDb(), 'No Such Dental')).toBeNull();
  });
});

describe('real bills (ADR-024)', () => {
  it('starts on test bills and says what is in the way', async () => {
    const first = await bill();
    expect(first.number).toMatch(new RegExp(`^${f.kanpur.code}T/\\d\\d-\\d\\d/00001$`));
    const s = await billsStatus(f.ctx('owner'));
    expect(s.real).toBe(false);
    // The fixture's Pune is registered for GST, and the clinic says it still uses its old software.
    expect(s.blockers.map((b) => b.text).join(' ')).toMatch(/old software.*Pune is registered for GST/);
    await expect(switchToRealBills(f.ctx('owner'), YES)).rejects.toBeInstanceOf(UserFacingError);
  });

  it('only the owner, and only after both ticks', async () => {
    await getDb().update(organisations).set({ parallelRun: false }).where(eq(organisations.id, f.orgId));
    await getDb().update(branches).set({ gstRegistered: false, gstin: null }).where(eq(branches.id, f.pune.id));
    await expect(switchToRealBills(f.ctx('manager'), YES)).rejects.toBeInstanceOf(ForbiddenError);
    await expect(switchToRealBills(f.ctx('owner'), { onlyHere: true, caSeen: false })).rejects.toBeInstanceOf(UserFacingError);
    expect((await billsStatus(f.ctx('owner'))).real).toBe(false);
  });

  it('can be undone until something real exists', async () => {
    await switchToRealBills(f.ctx('owner'), YES);
    expect((await billsStatus(f.ctx('owner'))).canUndo).toBe(true);
    await backToTestBills(f.ctx('owner'));
    expect((await bill()).number).toMatch(/T\/\d\d-\d\d\/00002$/); // the test series carries on where it was
  });

  it('numbers real bills and payments from 1, and leaves old test bills as tests', async () => {
    await switchToRealBills(f.ctx('owner'), YES);
    const real = await bill();
    expect(real.number).toMatch(new RegExp(`^${f.kanpur.code}/\\d\\d-\\d\\d/000001$`));
    expect((await bill()).number).toMatch(/000002$/);
    const rows = await getDb().select({ number: invoices.number, test: invoices.testSeries }).from(invoices).where(eq(invoices.branchId, f.kanpur.id));
    expect(rows.filter((r) => r.test).every((r) => r.number.includes('T/'))).toBe(true);
    expect(rows.filter((r) => r.test)).toHaveLength(2);
    expect(rows.filter((r) => !r.test)).toHaveLength(2);
    const pay = await recordReceipt(kanpur(), { patientId: pid, amountPaise: 10_000, mode: 'cash', idempotencyKey: key(), confirmAdvance: true } as Parameters<typeof recordReceipt>[1]);
    const rec = await getReceipt(kanpur(), pay.receiptId);
    expect(rec!.testSeries).toBe(false);
    expect(rec!.number).toMatch(new RegExp(`^${f.kanpur.code}R/\\d\\d-\\d\\d/00001$`));
    await expect(backToTestBills(f.ctx('owner'))).rejects.toThrow('can’t be undone');
  });

  it('keeps real numbers gapless and unique when desks bill at once', async () => {
    await Promise.all(Array.from({ length: 12 }, bill));
    const rows = await getDb().select({ number: invoices.number }).from(invoices).where(sql`${invoices.branchId} = ${f.kanpur.id} and not ${invoices.testSeries}`);
    expect(rows.map((r) => Number(r.number.split('/')[2])).sort((a, b) => a - b)).toEqual(Array.from({ length: 14 }, (_, i) => i + 1));
  });

  it('a cancelled real bill keeps its number, and the next one moves on', async () => {
    const b = await bill();
    await voidInvoice(kanpur(), b.invoiceId, 'Wrong treatment picked', false).catch(() => undefined);
    expect((await bill()).number).toMatch(/000016$/);
  });

  it('a bill keeps the name it was made out to', async () => {
    const b = await bill();
    await updatePatient(kanpur(), pid, { fullName: 'Asha Marriedname', phone: '9822041166', sex: 'F', age: 40 } as Parameters<typeof updatePatient>[2]);
    expect((await getInvoice(kanpur(), b.invoiceId))!.patientName).toBe('Asha Testpatient');
    // Bills from before this change have no name of their own and still show today's.
    await getDb().update(invoices).set({ patientName: null }).where(eq(invoices.id, b.invoiceId));
    expect((await getInvoice(kanpur(), b.invoiceId))!.patientName).toBe('Asha Marriedname');
  });

  it('won’t let a clinic on real bills start charging GST by itself', async () => {
    const d = { name: 'Pune', addressLine: '', city: 'Pune', state: 'Maharashtra', phone: '', gstRegistered: true, gstin: '27AAAAA0000A1Z5', dayCloseTolerance: '100', defaultFloat: '0' };
    const r = await updateBranchDetails(f.ctx('owner'), f.pune.id, d as Parameters<typeof updateBranchDetails>[2]);
    expect(r.ok).toBe(false);
    const n = await createBranch(f.ctx('owner'), { ...d, name: 'Third', code: 'Z9Z' } as Parameters<typeof createBranch>[1]);
    expect(n.ok).toBe(false);
  });

  it('the database refuses a real-bill sandbox', async () => {
    await expect(getDb().insert(organisations).values({ name: 'x', workspaceCode: null, sandboxOf: f.orgId, realBillsFrom: new Date() })).rejects.toThrow();
  });
});

describe('finding bills', () => {
  it('counts everything, not just the page shown, and searches by number, name and phone', async () => {
    const ids = [f.kanpur.id];
    const all = await countInvoices(kanpur(), { branchIds: ids });
    expect(all.n).toBeGreaterThan(10);
    const page = await listInvoices(kanpur(), { branchIds: ids, limit: 5, offset: 5 });
    expect(page).toHaveLength(5);
    expect(await listInvoices(kanpur(), { branchIds: ids, q: `${f.kanpur.code}T/` })).toHaveLength(2);
    expect((await countInvoices(kanpur(), { branchIds: ids, q: 'marriedname' })).n).toBe(all.n);
    expect((await countInvoices(kanpur(), { branchIds: ids, q: '98220 41166' })).n).toBe(all.n);
    expect((await countInvoices(kanpur(), { branchIds: ids, q: '%' })).n).toBe(all.n);
    expect((await countInvoices(kanpur(), { branchIds: ids, q: 'nobody' })).n).toBe(0);
  });
  it('the unpaid total is what is really owed', async () => {
    const ids = [f.kanpur.id];
    const unpaid = await countInvoices(kanpur(), { branchIds: ids, openOnly: true });
    const rows = await listInvoices(kanpur(), { branchIds: ids, openOnly: true, limit: 500 });
    expect(unpaid.n).toBe(rows.length);
    expect(unpaid.duePaise).toBe(rows.reduce((a, r) => a + r.duePaise, 0));
  });
  it('never finds another clinic’s bills', async () => {
    const other = await createFixture();
    expect((await countInvoices(other.ctx('owner'), { branchIds: [f.kanpur.id], q: 'Asha' })).n).toBe(0);
  });
});

describe('my account and activity', () => {
  it('changes your own password, signs you out elsewhere, and keeps you here', async () => {
    const here = await createSession(f.orgId, f.ownerId, 'sign_in');
    await createSession(f.orgId, f.ownerId, 'sign_in');
    const ctx = (await contextFromSession(here.sessionId, 'all'))!.ctx;
    expect((await myAccount(ctx)).email).toBe(f.emails.owner);
    const bad = await changeOwnPassword(ctx, here.sessionId, { current: 'not my password', next: 'a brand new one', again: 'a brand new one' });
    expect(bad).toEqual({ ok: false, fieldErrors: { current: 'That isn’t your current password.' } });
    expect((await changeOwnPassword(ctx, here.sessionId, { current: f.password, next: 'short', again: 'short' })).ok).toBe(false);
    expect(await changeOwnPassword(ctx, here.sessionId, { current: f.password, next: 'a brand new one', again: 'a brand new one' })).toEqual({ ok: true });
    const left = await getDb().select().from(sessions).where(eq(sessions.userId, f.ownerId));
    expect(left.map((s) => s.id)).toEqual([here.sessionId]);
    expect((await signInWithPassword(f.emails.owner, f.password)).ok).toBe(false);
    expect((await signInWithPassword(f.emails.owner, 'a brand new one')).ok).toBe(true);
  });

  it('five wrong tries lock it, the same as signing in', async () => {
    const other = await createFixture();
    const s = await createSession(other.orgId, other.ownerId, 'sign_in');
    const ctx = (await contextFromSession(s.sessionId, 'all'))!.ctx;
    for (let i = 0; i < 5; i++) await changeOwnPassword(ctx, s.sessionId, { current: `wrong ${i}`, next: 'a brand new one', again: 'a brand new one' });
    const r = await changeOwnPassword(ctx, s.sessionId, { current: other.password, next: 'a brand new one', again: 'a brand new one' });
    expect(r).toEqual({ ok: false, fieldErrors: { current: 'Too many attempts. Try again in 15 minutes.' } });
  });

  it('shows the owner who did what, and nobody else', async () => {
    const { rows } = await listActivity(f.ctx('owner'), { group: 'money' });
    expect(rows.some((r) => r.what === 'Switched to real bills')).toBe(true);
    expect(rows.find((r) => r.what === 'Made a bill')).toMatchObject({ number: expect.stringContaining(f.kanpur.code), href: expect.stringMatching(/^\/invoices\//) });
    expect(JSON.stringify(rows)).not.toContain('Asha');
    await expect(listActivity(f.ctx('manager'), { group: 'all' })).rejects.toBeInstanceOf(ForbiddenError);
    const other = await createFixture();
    expect((await listActivity(other.ctx('owner'), { group: 'all' })).rows.some((r) => r.what === 'Switched to real bills')).toBe(false);
  });
});
