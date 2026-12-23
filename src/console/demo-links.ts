import { createHash, randomBytes } from 'node:crypto';
import { and, desc, eq, gt, isNull, sql } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { demoLinks, organisations, users } from '@/db/schema';
import { createSession } from '@/lib/auth/session';
import { UserFacingError } from '@/services/context';
import { isUuid } from '@/services/util';
import { DEMO_STAFF } from './demo-data';
import { logOperator, type Operator } from './log';

/**
 * Links that open the demo clinic as one of its made-up staff (ADR-023). They
 * work many times until they expire, because a prospect opens one twice. The
 * demo clinic is checked again on every use, so a link can never lead into a
 * real clinic.
 */
const sha = (s: string) => createHash('sha256').update(s).digest('hex');
export const DEMO_LINK_DAYS = [1, 7, 30] as const;

export async function createDemoLink(op: Operator, input: { label: string; staffKey: string; days: number }): Promise<{ token: string; expiresAt: Date }> {
  const who = DEMO_STAFF.find((s) => s.key === input.staffKey);
  if (!who) throw new UserFacingError('Pick who the link opens as.');
  const days = (DEMO_LINK_DAYS as readonly number[]).includes(input.days) ? input.days : 7;
  const label = input.label.trim().replace(/\s+/g, ' ').slice(0, 80) || who.fullName;
  const token = randomBytes(24).toString('base64url');
  const expiresAt = new Date(Date.now() + days * 86_400_000);
  await getDb().insert(demoLinks).values({ label, demoEmail: who.email, tokenHash: sha(token), expiresAt });
  await logOperator(getDb(), op, 'demo.link', { detail: `${label}, ${days} ${days === 1 ? 'day' : 'days'}` });
  return { token, expiresAt };
}

export async function listDemoLinks() {
  const rows = await getDb().select().from(demoLinks).where(and(isNull(demoLinks.revokedAt), gt(demoLinks.expiresAt, new Date()))).orderBy(desc(demoLinks.createdAt)).limit(50);
  return rows.map((r) => ({ id: r.id, label: r.label, opensAs: DEMO_STAFF.find((s) => s.email === r.demoEmail)?.fullName ?? r.demoEmail, expiresAt: r.expiresAt, useCount: r.useCount, lastUsedAt: r.lastUsedAt }));
}

export async function revokeDemoLink(op: Operator, id: string): Promise<void> {
  if (!isUuid(id)) return;
  await getDb().update(demoLinks).set({ revokedAt: new Date() }).where(eq(demoLinks.id, id));
  await logOperator(getDb(), op, 'demo.link_off');
}

async function demoUser(email: string) {
  const [u] = await getDb().select({ id: users.id, orgId: users.orgId }).from(users).innerJoin(organisations, eq(organisations.id, users.orgId)).where(and(eq(users.email, email), eq(organisations.isDemo, true), eq(users.active, true))).limit(1);
  return u ?? null;
}

/** Follow a demo link. Null when it has run out, was switched off, or the demo isn't built. */
export async function enterDemo(token: string): Promise<{ sessionId: string; expiresAt: Date } | null> {
  if (!/^[A-Za-z0-9_-]{30,40}$/.test(token)) return null;
  const db = getDb();
  const [link] = await db.select().from(demoLinks).where(and(eq(demoLinks.tokenHash, sha(token)), isNull(demoLinks.revokedAt), gt(demoLinks.expiresAt, new Date()))).limit(1);
  if (!link) return null;
  const u = await demoUser(link.demoEmail);
  if (!u) return null;
  await db.update(demoLinks).set({ useCount: sql`${demoLinks.useCount} + 1`, lastUsedAt: new Date() }).where(eq(demoLinks.id, link.id));
  return createSession(u.orgId, u.id, 'demo_link');
}
