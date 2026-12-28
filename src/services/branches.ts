import { makesTestBills } from './bill-series';
import { and, asc, eq, inArray } from 'drizzle-orm';
import { getDb, type DB, type Tx } from '@/db/client';
import { branches } from '@/db/schema';
import { checkBranchCode, checkBranchDetails, type BranchDetailsInput } from '@/domain/branch';
import type { Paise } from '@/domain/money';
import type { FieldErrors } from '@/domain/staff';
import { writeAudit } from './audit';
import { canAnywhere, canDo, ForbiddenError, type TenantContext } from './context';
import { isUniqueViolation } from './util';
import { checkPrintHeader, type PrintHeaderInput } from '@/domain/print';

export interface BranchInfo {
  id: string;
  name: string;
  code: string;
  city: string | null;
  state: string | null;
  gstRegistered: boolean;
  gstin: string | null;
  dayCloseTolerancePaise: Paise;
  defaultFloatPaise: Paise;
  /** UPI scan-to-pay (T31); both null = no QR. */
  upiId: string | null;
  upiPayee: string | null;
  phone: string | null;
}

function toInfo(b: typeof branches.$inferSelect): BranchInfo {
  return {
    id: b.id,
    name: b.name,
    code: b.code,
    city: b.city,
    state: b.state,
    gstRegistered: b.gstRegistered,
    gstin: b.gstin,
    dayCloseTolerancePaise: b.dayCloseTolerancePaise as Paise,
    defaultFloatPaise: b.defaultFloatPaise as Paise,
    upiId: b.upiId,
    upiPayee: b.upiPayee,
    phone: b.phone,
  };
}

export async function listBranches(ctx: TenantContext): Promise<BranchInfo[]> {
  const rows = await getDb()
    .select()
    .from(branches)
    .where(and(eq(branches.orgId, ctx.orgId), inArray(branches.id, ctx.branchIds)))
    .orderBy(asc(branches.name));
  return rows.map(toInfo);
}

/** A branch this user can see, or ForbiddenError. Optionally row-locked inside a transaction. */
export async function getBranch(ctx: TenantContext, branchId: string, db: DB | Tx = getDb()): Promise<BranchInfo> {
  if (!ctx.branchIds.includes(branchId)) throw new ForbiddenError();
  const [b] = await db
    .select()
    .from(branches)
    .where(and(eq(branches.id, branchId), eq(branches.orgId, ctx.orgId)))
    .limit(1);
  if (!b) throw new ForbiddenError();
  return toInfo(b);
}

// ---------------------------------------------------------------------------
// Branch settings (Pilot 0 slice 2, T16). Owner only (branch.manage): GST
// registration and the GSTIN decide the tax on every future bill, and the
// tolerance decides which cash shortfall needs a written reason, so the
// person whose drawer is checked should not be the one setting them.
// ---------------------------------------------------------------------------

export interface BranchSettings extends BranchInfo {
  addressLine: string | null;
}

/** Branches this user may edit, with every editable field. */
export async function listBranchSettings(ctx: TenantContext): Promise<BranchSettings[]> {
  const editable = ctx.branchIds.filter((b) => canDo(ctx, 'branch.manage', b));
  if (editable.length === 0) throw new ForbiddenError();
  const rows = await getDb()
    .select()
    .from(branches)
    .where(and(eq(branches.orgId, ctx.orgId), inArray(branches.id, editable)))
    .orderBy(asc(branches.name));
  return rows.map((b) => ({ ...toInfo(b), addressLine: b.addressLine }));
}

/** ⚖️ Real bills with GST wait for a CA (ADR-024), so a clinic on real bills can't start charging it by itself. */
const GST_NEEDS_US = 'Your bills are real now. Before a branch charges GST, talk to Chairside: we check the tax with your CA first.';

export type SaveBranchResult = { ok: true } | { ok: false; fieldErrors: FieldErrors };

/**
 * Save branch details. Issued bills are unaffected: each snapshots the GST
 * status and GSTIN it was issued under. The code is never editable here.
 */
export async function updateBranchDetails(ctx: TenantContext, branchId: string, input: BranchDetailsInput): Promise<SaveBranchResult> {
  if (!canDo(ctx, 'branch.manage', branchId)) throw new ForbiddenError();
  const checked = checkBranchDetails(input);
  if (!checked.ok) return checked;
  return getDb().transaction(async (tx) => {
    const [b] = await tx
      .select()
      .from(branches)
      .where(and(eq(branches.id, branchId), eq(branches.orgId, ctx.orgId)))
      .for('update');
    if (!b) throw new ForbiddenError();
    if (checked.value.gstRegistered && !b.gstRegistered && !(await makesTestBills(tx, ctx.orgId))) return { ok: false as const, fieldErrors: { gstin: GST_NEEDS_US } };
    await tx.update(branches).set(checked.value).where(and(eq(branches.id, b.id), eq(branches.orgId, ctx.orgId)));
    const before = {
      name: b.name,
      addressLine: b.addressLine,
      city: b.city,
      state: b.state,
      phone: b.phone,
      gstRegistered: b.gstRegistered,
      gstin: b.gstin,
      dayCloseTolerancePaise: b.dayCloseTolerancePaise,
      defaultFloatPaise: b.defaultFloatPaise,
      upiId: b.upiId,
      upiPayee: b.upiPayee,
    };
    await writeAudit(tx, ctx, { action: 'branch.update', entityType: 'branch', entityId: b.id, branchId: b.id, before, after: checked.value });
    return { ok: true as const };
  });
}

// ---------------------------------------------------------------------------
// Printed header (Sprint 5, LET-174). Owner only (branch.manage).
// ---------------------------------------------------------------------------

export interface PrintHeader {
  branchId: string;
  name: string;
  addressLines: string[];
  phone: string | null;
  email: string | null;
  gstin: string | null;
  footer: string | null;
  logo: string | null;
  /** The raw settings, for the form. */
  settings: { printName: string; printAddress: string; printEmail: string; printFooter: string; printLogo: string };
}

/** What prints at the top of bills, estimates and prescriptions for a branch. Falls back to the branch details. */
export async function getPrintHeader(ctx: TenantContext, branchId: string, db: DB | Tx = getDb()): Promise<PrintHeader> {
  if (!ctx.branchIds.includes(branchId)) throw new ForbiddenError();
  const [b] = await db.select().from(branches).where(and(eq(branches.id, branchId), eq(branches.orgId, ctx.orgId))).limit(1);
  if (!b) throw new ForbiddenError();
  const fallback = [b.addressLine, [b.city, b.state, b.pincode].filter(Boolean).join(', ')].filter((x): x is string => !!x && x.trim() !== '');
  return {
    branchId: b.id,
    name: b.printName ?? b.name,
    addressLines: b.printAddress ? b.printAddress.split('\n') : fallback,
    phone: b.phone,
    email: b.printEmail,
    gstin: b.gstRegistered ? b.gstin : null,
    footer: b.printFooter,
    logo: b.printLogo,
    settings: { printName: b.printName ?? '', printAddress: b.printAddress ?? '', printEmail: b.printEmail ?? '', printFooter: b.printFooter ?? '', printLogo: b.printLogo ?? '' },
  };
}

export async function savePrintHeader(ctx: TenantContext, branchId: string, input: PrintHeaderInput): Promise<SaveBranchResult> {
  if (!isUuidLike(branchId) || !canDo(ctx, 'branch.manage', branchId)) throw new ForbiddenError();
  const checked = checkPrintHeader(input);
  if (!checked.ok) return checked;
  return getDb().transaction(async (tx) => {
    const [b] = await tx.select().from(branches).where(and(eq(branches.id, branchId), eq(branches.orgId, ctx.orgId))).for('update');
    if (!b) throw new ForbiddenError();
    await tx.update(branches).set(checked.value).where(and(eq(branches.id, b.id), eq(branches.orgId, ctx.orgId)));
    // The logo itself is not copied into the audit log: just whether it changed.
    const summary = (v: { printName: string | null; printAddress: string | null; printEmail: string | null; printFooter: string | null; printLogo: string | null }) => ({ ...v, printLogo: v.printLogo ? `${v.printLogo.length} chars` : null });
    await writeAudit(tx, ctx, { action: 'branch.print_header', entityType: 'branch', entityId: b.id, branchId: b.id, before: summary(b), after: summary(checked.value) });
    return { ok: true as const };
  });
}

const isUuidLike = (v: string) => /^[0-9a-f-]{36}$/i.test(v);

// ---------------------------------------------------------------------------
// Add a branch (Sprint 7, self-serve). Owner only (branch.manage). The new
// branch's bill series starts at 1 when its first bill is issued, as every
// branch's does. Org-wide grants (the owner) see it at once; staff are given
// it on the Team page; doctors add it to their hours in Settings → Doctors.
// ---------------------------------------------------------------------------

export type CreateBranchResult = { ok: true; id: string } | { ok: false; fieldErrors: FieldErrors };

/** Inserts and audits; shared with sign-up, which has no session yet. */
export async function insertBranch(tx: Tx, orgId: string, code: string, details: ReturnType<typeof checkBranchDetails> & { ok: true }) {
  const [row] = await tx.insert(branches).values({ orgId, code, ...details.value }).returning({ id: branches.id });
  return row!.id;
}

export async function createBranch(ctx: TenantContext, input: BranchDetailsInput & { code: string }): Promise<CreateBranchResult> {
  if (!canAnywhere(ctx, 'branch.manage')) throw new ForbiddenError();
  const fieldErrors: FieldErrors = {};
  const code = checkBranchCode(input.code);
  if (!code.ok) fieldErrors.code = code.error;
  const details = checkBranchDetails(input);
  if (!details.ok) Object.assign(fieldErrors, details.fieldErrors);
  if (!code.ok || !details.ok) return { ok: false, fieldErrors };
  try {
    return await getDb().transaction(async (tx) => {
      if (details.value.gstRegistered && !(await makesTestBills(tx, ctx.orgId))) return { ok: false as const, fieldErrors: { gstin: GST_NEEDS_US } };
      const id = await insertBranch(tx, ctx.orgId, code.code, details);
      await writeAudit(tx, ctx, { action: 'branch.create', entityType: 'branch', entityId: id, branchId: id, after: { code: code.code, ...details.value } });
      return { ok: true as const, id };
    });
  } catch (err) {
    if (isUniqueViolation(err, 'branches_org_code_unique')) return { ok: false, fieldErrors: { code: `Code ${code.code} is already used by another branch.` } };
    throw err;
  }
}
