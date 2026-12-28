import { count, eq, and, isNotNull } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { branches, organisations, users } from '@/db/schema';
import { clinicAccess, type Access, type Plan } from '@/domain/access';
import { businessDate } from '@/domain/dates';
import { canOrgWide } from '@/domain/permissions';
import { ForbiddenError, type TenantContext } from './context';

/** What the owner sees under Settings → Plan (UX audit, 28 Dec). Set by Chairside; read-only here. */
export interface PlanInfo {
  plan: Plan;
  access: Access;
  trialEndsOn: string | null;
  renewsOn: string | null;
  since: Date;
  workspaceCode: string;
  clinicName: string;
  branches: number;
  people: number;
}

export async function getPlan(ctx: TenantContext, today = businessDate()): Promise<PlanInfo> {
  if (!canOrgWide(ctx.grants, 'staff.manage') && !canOrgWide(ctx.grants, 'data.export')) throw new ForbiddenError();
  const db = getDb();
  const [o] = await db.select().from(organisations).where(eq(organisations.id, ctx.orgId)).limit(1);
  if (!o) throw new ForbiddenError();
  const [b] = await db.select({ n: count() }).from(branches).where(eq(branches.orgId, ctx.orgId));
  const [u] = await db.select({ n: count() }).from(users).where(and(eq(users.orgId, ctx.orgId), eq(users.active, true), isNotNull(users.passwordHash)));
  return { plan: o.plan as Plan, access: clinicAccess(o, today), trialEndsOn: o.trialEndsOn, renewsOn: o.renewsOn, since: o.claimedAt ?? o.createdAt, workspaceCode: o.workspaceCode ?? '', clinicName: o.name, branches: b?.n ?? 0, people: u?.n ?? 0 };
}
