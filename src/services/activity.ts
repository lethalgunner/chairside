import { and, asc, desc, eq, inArray, isNotNull, lt, sql } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { auditLog, branches, users } from '@/db/schema';
import { ACTIVITY, activityText, type ActivityGroup } from '@/domain/activity';
import { canOrgWide } from '@/domain/permissions';
import { ForbiddenError, type TenantContext } from './context';
import { isUuid } from './util';

/**
 * Who did what (UX audit, 28 Dec). Owner only. Reads the audit log that every
 * change already writes; shows the action, person, branch and, for money, the
 * number and amount. Never the before/after of a patient's details.
 */
export interface ActivityRow {
  id: string;
  at: Date;
  who: string;
  what: string;
  branch: string | null;
  number: string | null;
  amountPaise: number | null;
  href: string | null;
}
export const ACTIVITY_PAGE = 50;

export async function listActivity(ctx: TenantContext, f: { group: ActivityGroup; person?: string; before?: Date }): Promise<{ rows: ActivityRow[]; more: boolean }> {
  if (!canOrgWide(ctx.grants, 'data.export')) throw new ForbiddenError();
  const conds = [eq(auditLog.orgId, ctx.orgId)];
  if (f.group !== 'all') conds.push(inArray(auditLog.action, Object.keys(ACTIVITY).filter((a) => ACTIVITY[a]!.group === f.group)));
  if (f.person && isUuid(f.person)) conds.push(eq(auditLog.actorId, f.person));
  if (f.before) conds.push(lt(auditLog.occurredAt, f.before));
  const rows = await getDb()
    .select({ id: auditLog.id, at: auditLog.occurredAt, action: auditLog.action, type: auditLog.entityType, entityId: auditLog.entityId, who: users.fullName, branch: branches.name, number: sql<string | null>`${auditLog.after}->>'number'`, amount: sql<string | null>`coalesce(${auditLog.after}->>'totalPaise', ${auditLog.after}->>'amountPaise')` })
    .from(auditLog)
    .leftJoin(users, and(eq(users.id, auditLog.actorId), eq(users.orgId, ctx.orgId)))
    .leftJoin(branches, and(eq(branches.id, auditLog.branchId), eq(branches.orgId, ctx.orgId)))
    .where(and(...conds))
    .orderBy(desc(auditLog.occurredAt), desc(auditLog.id))
    .limit(ACTIVITY_PAGE + 1);
  const page: Record<string, string> = { invoice: 'invoices', receipt: 'receipts', patient: 'patients' };
  return {
    more: rows.length > ACTIVITY_PAGE,
    rows: rows.slice(0, ACTIVITY_PAGE).map((r) => ({
      id: r.id,
      at: r.at,
      who: r.who ?? 'Chairside',
      what: activityText(r.action),
      branch: r.branch,
      number: r.number,
      amountPaise: r.amount !== null && /^\d+$/.test(r.amount) ? Number(r.amount) : null,
      href: page[r.type] && r.entityId ? `/${page[r.type]}/${r.entityId}` : null,
    })),
  };
}

export async function activityPeople(ctx: TenantContext): Promise<{ id: string; name: string }[]> {
  if (!canOrgWide(ctx.grants, 'data.export')) throw new ForbiddenError();
  return getDb().select({ id: users.id, name: users.fullName }).from(users).where(and(eq(users.orgId, ctx.orgId), isNotNull(users.email))).orderBy(asc(users.fullName));
}
