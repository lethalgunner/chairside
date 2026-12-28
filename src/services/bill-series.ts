import { and, asc, count, eq } from 'drizzle-orm';
import { getDb, type DB, type Tx } from '@/db/client';
import { branches, invoices, organisations, receipts } from '@/db/schema';
import { canOrgWide } from '@/domain/permissions';
import { writeAudit } from './audit';
import { ForbiddenError, UserFacingError, type TenantContext } from './context';

/**
 * Test bills or real ones (ADR-024, amends ADR-012). One switch per workspace,
 * thrown by its owner in Settings; every workspace starts on test bills.
 *
 * Each bill and payment remembers which kind it was when it was made, so
 * switching changes only what comes next: old test bills keep saying so and
 * real ones start at number 1. A sandbox and the demo clinic can never make a
 * real one (the database refuses it too).
 */
export async function makesTestBills(db: DB | Tx, orgId: string): Promise<boolean> {
  const [o] = await db.select({ from: organisations.realBillsFrom, demo: organisations.isDemo, sandboxOf: organisations.sandboxOf }).from(organisations).where(eq(organisations.id, orgId)).limit(1);
  return !o || !o.from || o.demo || o.sandboxOf !== null;
}

export interface BillsStatus {
  real: boolean;
  since: Date | null;
  /** Sandbox or demo: always test, and nothing here can change that. */
  alwaysTest: boolean;
  /** What stands in the way, in words the owner can act on. Empty = ready. */
  blockers: { text: string; href?: string; link?: string }[];
  /** Worth fixing first, but not in the way. */
  hints: { text: string; href: string; link: string }[];
  /** What the next real bill will be called, per branch. */
  branches: { name: string; code: string }[];
  /** No real bill or payment exists yet, so it can still be undone. */
  canUndo: boolean;
}

export async function billsStatus(ctx: TenantContext, db: DB | Tx = getDb()): Promise<BillsStatus> {
  if (!canOrgWide(ctx.grants, 'staff.manage')) throw new ForbiddenError();
  const [o] = await db.select().from(organisations).where(eq(organisations.id, ctx.orgId)).limit(1);
  if (!o) throw new ForbiddenError();
  const bs = await db.select().from(branches).where(eq(branches.orgId, ctx.orgId)).orderBy(asc(branches.name));
  const blockers: BillsStatus['blockers'] = [];
  if (o.parallelRun) blockers.push({ text: 'Settings still say you use your old software too. Turn that off first.', href: '/settings/clinic', link: 'Open Clinic' });
  const gst = bs.filter((b) => b.gstRegistered);
  // ⚖️ GST rates and layout aren't signed off by a CA yet, so a registered clinic can't bill for real on its own say-so.
  if (gst.length) blockers.push({ text: `${gst.map((b) => b.name).join(' and ')} ${gst.length === 1 ? 'is' : 'are'} registered for GST. Talk to Chairside first: we go through the tax on your bills with your CA before they become real.` });
  const hints = bs.filter((b) => !b.printAddress && !b.addressLine).map((b) => ({ text: `${b.name}’s bills have no address yet.`, href: '/settings/print', link: 'Open Bill header' }));
  const real = !!o.realBillsFrom;
  return { real, since: o.realBillsFrom, alwaysTest: o.isDemo || o.sandboxOf !== null, blockers, hints, branches: bs.map((b) => ({ name: b.name, code: b.code })), canUndo: real && (await realDocuments(db, ctx.orgId)) === 0 };
}

async function realDocuments(db: DB | Tx, orgId: string): Promise<number> {
  const [i] = await db.select({ n: count() }).from(invoices).where(and(eq(invoices.orgId, orgId), eq(invoices.testSeries, false)));
  const [r] = await db.select({ n: count() }).from(receipts).where(and(eq(receipts.orgId, orgId), eq(receipts.testSeries, false)));
  return (i?.n ?? 0) + (r?.n ?? 0);
}

/** Owner only. From now on, bills and payments here are real and numbered from 1. */
export async function switchToRealBills(ctx: TenantContext, agreed: { onlyHere: boolean; caSeen: boolean }): Promise<void> {
  if (!canOrgWide(ctx.grants, 'staff.manage')) throw new ForbiddenError();
  if (!agreed.onlyHere || !agreed.caSeen) throw new UserFacingError('Tick both boxes first.');
  await getDb().transaction(async (tx) => {
    const [o] = await tx.select({ id: organisations.id }).from(organisations).where(eq(organisations.id, ctx.orgId)).for('update');
    if (!o) throw new ForbiddenError();
    const s = await billsStatus(ctx, tx);
    if (s.real) return; // pressed twice
    if (s.alwaysTest) throw new UserFacingError('Bills here are always test bills.');
    if (s.blockers.length) throw new UserFacingError(s.blockers[0]!.text);
    const now = new Date();
    await tx.update(organisations).set({ realBillsFrom: now }).where(eq(organisations.id, ctx.orgId));
    await writeAudit(tx, ctx, { action: 'bills.real', entityType: 'organisation', entityId: ctx.orgId, before: { real: false }, after: { real: true, ownerConfirmed: agreed } });
  });
}

/** For a switch pressed too soon. Refused once anything real exists: real numbers can't have a hole at the start. */
export async function backToTestBills(ctx: TenantContext): Promise<void> {
  if (!canOrgWide(ctx.grants, 'staff.manage')) throw new ForbiddenError();
  await getDb().transaction(async (tx) => {
    const [o] = await tx.select().from(organisations).where(eq(organisations.id, ctx.orgId)).for('update');
    if (!o) throw new ForbiddenError();
    if (!o.realBillsFrom) return;
    if ((await realDocuments(tx, ctx.orgId)) > 0) throw new UserFacingError('You already have real bills or payments, so this can’t be undone. Try things out in the sandbox instead.');
    await tx.update(organisations).set({ realBillsFrom: null }).where(eq(organisations.id, ctx.orgId));
    await writeAudit(tx, ctx, { action: 'bills.back_to_test', entityType: 'organisation', entityId: ctx.orgId, before: { real: true }, after: { real: false } });
  });
}
