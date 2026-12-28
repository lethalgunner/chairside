import { createHash, randomBytes } from 'node:crypto';
import { and, asc, count, desc, eq, gt, isNull, sql } from 'drizzle-orm';
import { getDb, type Tx } from '@/db/client';
import { auditLog, branches, catalogueItems, clinicClaims, invoices, memberships, operatorLog, organisations, patients, passwordSetupTokens, users } from '@/db/schema';
import { clinicAccess, trialEnd, type Access, type Plan } from '@/domain/access';
import { checkBranchDetails, STATES } from '@/domain/branch';
import { classifyImport, countImport, parseCatalogueImport } from '@/domain/catalogue-import';
import { clinicStage, type Stage } from '@/domain/clinic-stage';
import { addDays, businessDate, isIsoDate } from '@/domain/dates';
import { ROLE_LABELS, type Role } from '@/domain/permissions';
import { normaliseIndianMobile } from '@/domain/phone';
import { STARTER_TREATMENTS, starterRow, stateForCity, suggestBranchCode } from '@/domain/starter-prices';
import type { FieldErrors } from '@/domain/staff';
import { insertBranch } from '@/services/branches';
import { UserFacingError } from '@/services/context';
import { isUuid, toInt } from '@/services/util';
import { logOperator, type Operator } from './log';

/**
 * Clinics, as Chairside sees them (ADR-023). Counts and dates only: this file
 * never reads a patient's name, a phone number other than the owner contact KS
 * typed, or any amount of money. Keep it that way.
 */

export const CLAIM_DAYS = 14;
const sha = (s: string) => createHash('sha256').update(s).digest('hex');

export interface ClinicRow {
  id: string;
  name: string;
  /** Six digits (ADR-024). */
  workspaceCode: string;
  realBillsFrom: Date | null;
  renewsOn: string | null;
  plan: Plan;
  access: Access;
  stage: Stage;
  contactName: string | null;
  contactPhone: string | null;
  branches: number;
  staff: number;
  patients: number;
  bills: number;
  billsLast7: number;
  closedLast7: number;
  lastBillOn: string | null;
  lastClosedOn: string | null;
  lastSignInAt: Date | null;
  trialEndsOn: string | null;
  pausedAt: Date | null;
  linkExpiresAt: Date | null;
  createdAt: Date;
  isDemo: boolean;
  demoBuiltAt: Date | null;
}

export async function listClinics(today = businessDate(), onlyId?: string): Promise<ClinicRow[]> {
  const since = addDays(today, -6);
  const rows = await getDb().execute(sql`
    select o.id, o.name, o.workspace_code, o.real_bills_from, o.renews_on::text as renews_on, o.plan, o.trial_ends_on::text as trial_ends_on, o.paused_at, o.is_demo, o.demo_built_at, o.contact_name, o.contact_phone, o.awaiting_claim_since, o.created_at,
      (select count(*) from branches b where b.org_id = o.id) as branches,
      (select count(*) from users u where u.org_id = o.id and u.active and u.password_hash is not null) as staff,
      (select count(*) from patients p where p.org_id = o.id) as patients,
      (select count(*) from invoices i where i.org_id = o.id and i.status = 'issued') as bills,
      (select count(*) from invoices i where i.org_id = o.id and i.status = 'issued' and i.issued_on >= ${since} and i.issued_on <= ${today}) as bills7,
      (select max(i.issued_on)::text from invoices i where i.org_id = o.id and i.status = 'issued') as last_bill,
      (select count(distinct d.business_date) from day_books d where d.org_id = o.id and d.status = 'closed' and d.business_date >= ${since} and d.business_date <= ${today}) as closed7,
      (select max(d.business_date)::text from day_books d where d.org_id = o.id and d.status = 'closed') as last_closed,
      (select max(a.occurred_at) from audit_log a where a.org_id = o.id and a.action in ('sign_in', 'password_set_from_invite', 'signup', 'claimed')) as last_sign_in,
      (select max(c.expires_at) from clinic_claims c where c.clinic_id = o.id and c.used_at is null) as link_expires
    from organisations o
    where o.sandbox_of is null ${onlyId ? sql`and o.id = ${onlyId}` : sql``}
    order by o.is_demo, o.created_at desc`);
  const when = (v: unknown) => (v ? new Date(v as string) : null);
  return (rows as unknown as Record<string, unknown>[]).map((r) => {
    const access = clinicAccess({ plan: String(r.plan), trialEndsOn: r.trial_ends_on as string | null, pausedAt: when(r.paused_at) }, today);
    const linkExpiresAt = when(r.link_expires);
    const bills = toInt(r.bills);
    const lastClosedOn = (r.last_closed as string | null) ?? null;
    const lastBillOn = (r.last_bill as string | null) ?? null;
    return {
      id: String(r.id),
      name: String(r.name),
      workspaceCode: String(r.workspace_code ?? ''),
      realBillsFrom: when(r.real_bills_from),
      renewsOn: (r.renews_on as string | null) ?? null,
      plan: r.plan as Plan,
      access,
      stage: clinicStage(
        { isDemo: r.is_demo === true, awaitingClaim: !!r.awaiting_claim_since, linkExpired: !linkExpiresAt || linkExpiresAt.getTime() < Date.now(), viewOnly: access.mode === 'view_only', bills, lastBillOn, lastClosedOn },
        today,
      ),
      contactName: (r.contact_name as string | null) ?? null,
      contactPhone: (r.contact_phone as string | null) ?? null,
      branches: toInt(r.branches),
      staff: toInt(r.staff),
      patients: toInt(r.patients),
      bills,
      billsLast7: toInt(r.bills7),
      closedLast7: toInt(r.closed7),
      lastBillOn,
      lastClosedOn,
      lastSignInAt: when(r.last_sign_in),
      trialEndsOn: (r.trial_ends_on as string | null) ?? null,
      pausedAt: when(r.paused_at),
      linkExpiresAt,
      createdAt: when(r.created_at)!,
      isDemo: r.is_demo === true,
      demoBuiltAt: when(r.demo_built_at),
    };
  });
}

export interface ClinicPerson {
  id: string;
  fullName: string;
  email: string | null;
  roles: string[];
  isOwner: boolean;
  active: boolean;
  canSignIn: boolean;
  lastSignInAt: Date | null;
  linkExpiresAt: Date | null;
}

export async function getClinic(id: string, today = businessDate()) {
  if (!isUuid(id)) return null;
  const [clinic] = await listClinics(today, id);
  if (!clinic) return null;
  const db = getDb();
  const [branchRows, people, log, priced] = await Promise.all([
    db.select({ id: branches.id, name: branches.name, code: branches.code, city: branches.city, state: branches.state, gstRegistered: branches.gstRegistered }).from(branches).where(eq(branches.orgId, id)).orderBy(asc(branches.name)),
    clinicPeople(id),
    db.select().from(operatorLog).where(eq(operatorLog.clinicId, id)).orderBy(desc(operatorLog.at)).limit(20),
    db.select({ all: count(), priced: sql<number>`count(*) filter (where ${catalogueItems.defaultPricePaise} > 0)::int` }).from(catalogueItems).where(and(eq(catalogueItems.orgId, id), eq(catalogueItems.active, true))),
  ]);
  return { ...clinic, branchRows, people, log, prices: priced[0] ?? { all: 0, priced: 0 } };
}

async function clinicPeople(orgId: string): Promise<ClinicPerson[]> {
  const db = getDb();
  const rows = await db.select({ id: users.id, fullName: users.fullName, email: users.email, active: users.active, hash: sql<boolean>`${users.passwordHash} is not null` }).from(users).where(eq(users.orgId, orgId)).orderBy(asc(users.fullName));
  const grants = await db.select({ userId: memberships.userId, role: memberships.role, branch: branches.name }).from(memberships).leftJoin(branches, eq(branches.id, memberships.branchId)).where(eq(memberships.orgId, orgId));
  const seen = await db.select({ actorId: auditLog.actorId, at: sql<Date>`max(${auditLog.occurredAt})` }).from(auditLog).where(and(eq(auditLog.orgId, orgId), sql`${auditLog.action} in ('sign_in', 'password_set_from_invite', 'signup', 'claimed')`)).groupBy(auditLog.actorId);
  const links = await db.select({ userId: passwordSetupTokens.userId, expiresAt: sql<Date>`max(${passwordSetupTokens.expiresAt})` }).from(passwordSetupTokens).where(and(eq(passwordSetupTokens.orgId, orgId), isNull(passwordSetupTokens.usedAt), gt(passwordSetupTokens.expiresAt, new Date()))).groupBy(passwordSetupTokens.userId);
  return rows.map((u) => ({
    id: u.id,
    fullName: u.fullName,
    email: u.email,
    roles: grants.filter((g) => g.userId === u.id).map((g) => (g.branch ? `${ROLE_LABELS[g.role as Role]}, ${g.branch}` : ROLE_LABELS[g.role as Role])),
    isOwner: grants.some((g) => g.userId === u.id && g.role === 'owner'),
    active: u.active,
    canSignIn: u.active && u.hash === true && !!u.email,
    lastSignInAt: toDate(seen.find((s) => s.actorId === u.id)?.at),
    linkExpiresAt: toDate(links.find((l) => l.userId === u.id)?.expiresAt),
  }));
}
const toDate = (v: unknown) => (v ? new Date(v as string) : null);

// ─── Prepare ────────────────────────────────────────────────────────────────

export interface PrepareInput {
  clinicName: string;
  city: string;
  state: string;
  ownerName: string;
  ownerPhone: string;
  /** 'starter' = common treatments with no prices; 'paste' = the clinic's own list; 'none'. */
  prices: 'starter' | 'paste' | 'none';
  priceText: string;
  /** Set after the "same name" warning. */
  sameNameOk: boolean;
}
export type PrepareResult =
  | { ok: true; clinicId: string; token: string; expiresAt: Date }
  | { ok: false; fieldErrors: FieldErrors; sameName?: boolean };

/**
 * A clinic with nobody in it: its first branch, a price list and a claim link.
 * No login exists until the owner opens the link, so there is nothing here for
 * anyone at Chairside to sign in to.
 */
export async function prepareClinic(op: Operator, input: PrepareInput): Promise<PrepareResult> {
  const fieldErrors: FieldErrors = {};
  const clinicName = squash(input.clinicName);
  if (clinicName.length < 2 || clinicName.length > 80) fieldErrors.clinicName = 'Enter the clinic’s name (2 to 80 characters).';
  const city = squash(input.city);
  if (city.length < 2 || city.length > 60) fieldErrors.city = 'Enter the city.';
  const state = input.state || stateForCity(city) || '';
  if (!fieldErrors.city && !STATES.includes(state)) fieldErrors.state = 'Pick the state.';
  const ownerName = squash(input.ownerName);
  if (ownerName.length < 2 || ownerName.length > 80) fieldErrors.ownerName = 'Enter the owner’s name.';
  const phone = normaliseIndianMobile(input.ownerPhone);
  if (!phone) fieldErrors.ownerPhone = 'Enter a 10-digit Indian mobile number.';

  let pasted: ReturnType<typeof classifyImport> = [];
  if (input.prices === 'paste') {
    const parsed = parseCatalogueImport(input.priceText);
    if (!parsed.ok) fieldErrors.priceText = parsed.error;
    else {
      pasted = classifyImport(parsed.rows, new Map());
      const bad = pasted.filter((r) => r.status === 'error');
      if (bad.length > 0) fieldErrors.priceText = `${bad.length} ${bad.length === 1 ? 'row has' : 'rows have'} a problem. The first is row ${bad[0]!.line}. Fix it, or start with common treatments and let the clinic add prices.`;
      else if (countImport(pasted).new === 0) fieldErrors.priceText = 'Paste at least one treatment.';
    }
  }
  const details = checkBranchDetails({ name: city || 'Main', addressLine: '', city, state: STATES.includes(state) ? state : 'Maharashtra', phone: '', gstRegistered: false, gstin: '', dayCloseTolerance: '100', defaultFloat: '0' });
  if (!details.ok) fieldErrors.city ??= Object.values(details.fieldErrors)[0] ?? 'Check the city.';
  if (Object.keys(fieldErrors).length > 0 || !details.ok || !phone) return { ok: false, fieldErrors };

  const db = getDb();
  if (!input.sameNameOk) {
    const [same] = await db.select({ id: organisations.id }).from(organisations).where(sql`lower(${organisations.name}) = ${clinicName.toLowerCase()}`).limit(1);
    if (same) return { ok: false, sameName: true, fieldErrors: { clinicName: 'A clinic with this name already exists. Press again if this is a different one.' } };
  }

  return db.transaction(async (tx) => {
    const now = new Date();
    const [org] = await tx.insert(organisations).values({ name: clinicName, parallelRun: false, plan: 'trial', contactName: ownerName, contactPhone: phone, awaitingClaimSince: now }).returning({ id: organisations.id });
    const orgId = org!.id;
    await insertBranch(tx, orgId, suggestBranchCode(city), details);
    if (input.prices === 'starter') await tx.insert(catalogueItems).values(STARTER_TREATMENTS.map((i) => ({ orgId, defaultPricePaise: 0, ...starterRow(i) })));
    if (input.prices === 'paste') await tx.insert(catalogueItems).values(pasted.map((r) => ({ orgId, ...r.value! })));
    const claim = await newClaim(tx, orgId);
    await logOperator(tx, op, 'clinic.prepare', { clinic: { id: orgId, name: clinicName }, detail: city });
    return { ok: true as const, clinicId: orgId, ...claim };
  });
}
const squash = (s: string) => s.trim().replace(/\s+/g, ' ');

async function newClaim(tx: Tx, clinicId: string): Promise<{ token: string; expiresAt: Date }> {
  const now = new Date();
  await tx.update(clinicClaims).set({ expiresAt: now }).where(and(eq(clinicClaims.clinicId, clinicId), isNull(clinicClaims.usedAt), gt(clinicClaims.expiresAt, now)));
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(now.getTime() + CLAIM_DAYS * 86_400_000);
  await tx.insert(clinicClaims).values({ clinicId, tokenHash: sha(token), expiresAt });
  return { token, expiresAt };
}

async function lockClinic(tx: Tx, id: string) {
  if (!isUuid(id)) throw new UserFacingError('That clinic no longer exists.');
  const [o] = await tx.select().from(organisations).where(eq(organisations.id, id)).for('update');
  if (!o) throw new UserFacingError('That clinic no longer exists.');
  return o;
}

/** A fresh link for the owner. The old one stops working. */
export async function renewClaimLink(op: Operator, clinicId: string): Promise<{ token: string; expiresAt: Date }> {
  return getDb().transaction(async (tx) => {
    const o = await lockClinic(tx, clinicId);
    if (!o.awaitingClaimSince) throw new UserFacingError('This clinic already has its owner. Use People to help someone sign in.');
    const claim = await newClaim(tx, o.id);
    await logOperator(tx, op, 'clinic.new_link', { clinic: o });
    return claim;
  });
}

/** Remove a clinic nobody took over. Refused the moment anyone or anything real is in it. */
export async function deleteUnclaimed(op: Operator, clinicId: string): Promise<void> {
  await getDb().transaction(async (tx) => {
    const o = await lockClinic(tx, clinicId);
    const [u] = await tx.select({ n: count() }).from(users).where(eq(users.orgId, o.id));
    const [p] = await tx.select({ n: count() }).from(patients).where(eq(patients.orgId, o.id));
    const [i] = await tx.select({ n: count() }).from(invoices).where(eq(invoices.orgId, o.id));
    if (!o.awaitingClaimSince || o.claimedAt || (u?.n ?? 0) + (p?.n ?? 0) + (i?.n ?? 0) > 0) throw new UserFacingError('Only a clinic nobody has claimed can be deleted here.');
    await tx.delete(clinicClaims).where(eq(clinicClaims.clinicId, o.id));
    await tx.delete(catalogueItems).where(eq(catalogueItems.orgId, o.id));
    await tx.delete(branches).where(eq(branches.orgId, o.id));
    await tx.delete(organisations).where(eq(organisations.id, o.id));
    await logOperator(tx, op, 'clinic.delete_unclaimed', { clinic: o });
  });
}

// ─── Plan, trial, pause ─────────────────────────────────────────────────────

export async function setTrialEnd(op: Operator, clinicId: string, endsOn: string, today = businessDate()): Promise<void> {
  if (!isIsoDate(endsOn) || endsOn < today || endsOn > addDays(today, 180)) throw new UserFacingError('Pick a date from today to six months ahead.');
  await getDb().transaction(async (tx) => {
    const o = await lockClinic(tx, clinicId);
    if (o.isDemo) throw new UserFacingError('The demo clinic has no trial.');
    if (o.awaitingClaimSince) throw new UserFacingError('The trial starts when the owner claims the clinic.');
    await tx.update(organisations).set({ plan: 'trial', trialEndsOn: endsOn }).where(eq(organisations.id, o.id));
    await logOperator(tx, op, 'clinic.trial', { clinic: o, detail: `ends ${endsOn}` });
  });
}

export async function setPlan(op: Operator, clinicId: string, plan: 'pilot' | 'books', renewsOn: string | null = null, today = businessDate()): Promise<void> {
  if (renewsOn && (!isIsoDate(renewsOn) || renewsOn <= today || renewsOn > addDays(today, 1100))) throw new UserFacingError('Pick a renewal date from tomorrow to three years ahead.');
  await getDb().transaction(async (tx) => {
    const o = await lockClinic(tx, clinicId);
    if (o.isDemo) throw new UserFacingError('The demo clinic has no plan.');
    if (o.awaitingClaimSince) throw new UserFacingError('The owner hasn’t claimed this clinic yet.');
    await tx.update(organisations).set({ plan, trialEndsOn: null, renewsOn: plan === 'books' ? renewsOn : null }).where(eq(organisations.id, o.id));
    await logOperator(tx, op, 'clinic.plan', { clinic: o, detail: renewsOn && plan === 'books' ? `${plan}, renews ${renewsOn}` : plan });
  });
}

/** Paused = view-only for everyone there, at once. Nothing is deleted and nobody is signed out. */
export async function setPaused(op: Operator, clinicId: string, paused: boolean): Promise<void> {
  await getDb().transaction(async (tx) => {
    const o = await lockClinic(tx, clinicId);
    if (o.isDemo) throw new UserFacingError('The demo clinic can’t be paused.');
    await tx.update(organisations).set({ pausedAt: paused ? new Date() : null }).where(eq(organisations.id, o.id));
    await logOperator(tx, op, paused ? 'clinic.pause' : 'clinic.resume', { clinic: o });
  });
}

export { trialEnd };
