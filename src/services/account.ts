import { and, eq, gt, ne, sql } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { loginFailures, memberships, branches, sessions, users } from '@/db/schema';
import { ROLE_LABELS, type Role } from '@/domain/permissions';
import { hashPassword, MIN_PASSWORD_LENGTH, verifyPassword } from '@/lib/auth/password';
import { writeAudit } from './audit';
import { ForbiddenError, type TenantContext } from './context';

/** The signed-in person's own account (UX audit, 28 Dec). Everyone has this, whatever their role. */
export async function myAccount(ctx: TenantContext): Promise<{ fullName: string; email: string | null; roles: string[] }> {
  const db = getDb();
  const [u] = await db.select({ fullName: users.fullName, email: users.email }).from(users).where(and(eq(users.id, ctx.userId), eq(users.orgId, ctx.orgId))).limit(1);
  if (!u) throw new ForbiddenError();
  const rows = await db.select({ role: memberships.role, branch: branches.name }).from(memberships).leftJoin(branches, eq(branches.id, memberships.branchId)).where(and(eq(memberships.userId, ctx.userId), eq(memberships.orgId, ctx.orgId)));
  return { ...u, roles: rows.map((r) => `${ROLE_LABELS[r.role as Role]}${r.branch ? `, ${r.branch}` : ''}`) };
}

export type ChangePasswordResult = { ok: true } | { ok: false; fieldErrors: Record<string, string> };
const TRIES = 5;
const WINDOW_MS = 15 * 60_000;

/**
 * Change your own password. Needs the current one, counts wrong tries with the
 * sign-in ones (so an unlocked computer can't be used to guess it), and signs
 * you out everywhere except here.
 */
export async function changeOwnPassword(ctx: TenantContext, sessionId: string, input: { current: string; next: string; again: string }): Promise<ChangePasswordResult> {
  const fieldErrors: Record<string, string> = {};
  if (!input.current) fieldErrors.current = 'Enter your current password.';
  if (input.next.length < MIN_PASSWORD_LENGTH) fieldErrors.next = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  else if (input.next === input.current) fieldErrors.next = 'Pick a different password from the current one.';
  if (input.next !== input.again) fieldErrors.again = 'The two passwords don’t match.';
  if (Object.keys(fieldErrors).length) return { ok: false, fieldErrors };
  const db = getDb();
  const [u] = await db.select().from(users).where(and(eq(users.id, ctx.userId), eq(users.orgId, ctx.orgId), eq(users.active, true))).limit(1);
  if (!u?.passwordHash || !u.email) throw new ForbiddenError();
  const [f] = await db.select({ n: sql<number>`count(*)::int` }).from(loginFailures).where(and(eq(loginFailures.email, u.email), gt(loginFailures.occurredAt, new Date(Date.now() - WINDOW_MS))));
  if ((f?.n ?? 0) >= TRIES) return { ok: false, fieldErrors: { current: 'Too many attempts. Try again in 15 minutes.' } };
  if (!(await verifyPassword(input.current, u.passwordHash))) {
    await db.insert(loginFailures).values({ email: u.email });
    return { ok: false, fieldErrors: { current: 'That isn’t your current password.' } };
  }
  const passwordHash = await hashPassword(input.next);
  await db.transaction(async (tx) => {
    await tx.update(users).set({ passwordHash }).where(eq(users.id, u.id));
    await tx.delete(sessions).where(and(eq(sessions.userId, u.id), ne(sessions.id, sessionId)));
    await tx.delete(loginFailures).where(eq(loginFailures.email, u.email!));
    await writeAudit(tx, ctx, { action: 'account.password_changed', entityType: 'user', entityId: u.id });
  });
  return { ok: true };
}
