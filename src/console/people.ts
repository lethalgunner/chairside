import { and, asc, eq, ilike, isNull, ne, or, sql } from 'drizzle-orm';
import { getDb, type Tx } from '@/db/client';
import { memberships, organisations, users } from '@/db/schema';
import { ROLE_LABELS, type Role } from '@/domain/permissions';
import { checkStaffGrant } from '@/domain/staff';
import type { FieldErrors } from '@/domain/staff';
import { cancelInvites, createInvite } from '@/lib/auth/invite';
import { revokeUserSessions } from '@/lib/auth/session';
import { writeAudit } from '@/services/audit';
import { UserFacingError } from '@/services/context';
import { upsertStaffGrant } from '@/services/staff';
import { isUuid } from '@/services/util';
import { logOperator, type Operator } from './log';

/**
 * Clinic staff logins, for when nobody at the clinic can help (ADR-023).
 * Staff only: patients are never searched here. KS never sees or sets a
 * password; every fix is a one-time link the person uses themselves. Each
 * change is written to the clinic's own audit log too, with no clinic actor.
 */
export interface FoundPerson {
  id: string;
  fullName: string;
  email: string | null;
  clinicId: string;
  clinicName: string;
  roles: string;
  active: boolean;
  hasPassword: boolean;
}

export async function findPeople(q: string): Promise<FoundPerson[]> {
  const term = q.trim().slice(0, 80);
  if (term.length < 2) return [];
  const like = `%${term.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
  const rows = await getDb()
    .select({
      id: users.id,
      fullName: users.fullName,
      email: users.email,
      clinicId: organisations.id,
      clinicName: organisations.name,
      roles: sql<string[]>`coalesce((select array_agg(distinct m.role::text) from memberships m where m.user_id = users.id), '{}')`,
      active: users.active,
      hasPassword: sql<boolean>`users.password_hash is not null`,
    })
    .from(users)
    .innerJoin(organisations, eq(organisations.id, users.orgId))
    .where(and(eq(organisations.isDemo, false), isNull(organisations.sandboxOf), or(ilike(users.fullName, like), ilike(users.email, like))))
    .orderBy(asc(users.fullName))
    .limit(30);
  return rows.map((r) => ({ ...r, roles: r.roles.map((x) => ROLE_LABELS[x as Role] ?? x).join(', ') }));
}

async function lockPerson(tx: Tx, userId: string) {
  if (!isUuid(userId)) throw new UserFacingError('That person no longer exists.');
  const [row] = await tx.select({ u: users, o: organisations }).from(users).innerJoin(organisations, eq(organisations.id, users.orgId)).where(eq(users.id, userId)).for('update', { of: users });
  if (!row) throw new UserFacingError('That person no longer exists.');
  if (row.o.isDemo) throw new UserFacingError('Open the demo clinic with a demo link instead.');
  return row;
}

/** A one-time link to choose a (new) password. Their old one keeps working until they use it. */
export async function signInLinkFor(op: Operator, userId: string): Promise<{ token: string; expiresAt: Date; fullName: string; phone: string | null }> {
  return getDb().transaction(async (tx) => {
    const { u, o } = await lockPerson(tx, userId);
    if (!u.active) throw new UserFacingError('Turn their login back on first.');
    if (!u.email) throw new UserFacingError('They have no email yet, so they can’t sign in. Use Add an owner, or ask the clinic to invite them.');
    const { token, expiresAt } = await createInvite(tx, { orgId: o.id, userId: u.id });
    await writeAudit(tx, { orgId: o.id, userId: null }, { action: 'support.sign_in_link', entityType: 'user', entityId: u.id, after: { expiresAt } });
    await logOperator(tx, op, 'person.link', { clinic: o, detail: u.fullName });
    return { token, expiresAt, fullName: u.fullName, phone: u.phone };
  });
}

export async function setPersonActive(op: Operator, userId: string, active: boolean): Promise<void> {
  await getDb().transaction(async (tx) => {
    const { u, o } = await lockPerson(tx, userId);
    if (u.active === active) return;
    if (!active) {
      const [isOwner] = await tx.select({ id: memberships.id }).from(memberships).where(and(eq(memberships.userId, u.id), eq(memberships.role, 'owner'))).limit(1);
      const [other] = await tx
        .select({ id: users.id })
        .from(users)
        .innerJoin(memberships, eq(memberships.userId, users.id))
        .where(and(eq(users.orgId, o.id), eq(memberships.role, 'owner'), eq(users.active, true), ne(users.id, u.id), sql`users.password_hash is not null`))
        .limit(1);
      if (isOwner && !other) throw new UserFacingError('This is the only owner who can sign in. Add another owner first.');
    }
    await tx.update(users).set({ active }).where(eq(users.id, u.id));
    if (!active) {
      await revokeUserSessions(tx, u.id);
      await cancelInvites(tx, u.id);
    }
    await writeAudit(tx, { orgId: o.id, userId: null }, { action: active ? 'support.reactivate' : 'support.deactivate', entityType: 'user', entityId: u.id, before: { active: !active }, after: { active } });
    await logOperator(tx, op, active ? 'person.on' : 'person.off', { clinic: o, detail: u.fullName });
  });
}

/** Give a clinic an owner login, for one whose owner never signed in. Returns a link when they need a password. */
export async function addOwner(
  op: Operator,
  clinicId: string,
  input: { fullName: string; email: string },
): Promise<{ ok: true; token: string | null; expiresAt: Date | null; fullName: string } | { ok: false; fieldErrors: FieldErrors }> {
  const checked = checkStaffGrant({ email: input.email, fullName: input.fullName, linkUserId: '', role: 'owner', branchId: '' });
  if (!checked.ok) return checked;
  return getDb().transaction(async (tx) => {
    if (!isUuid(clinicId)) throw new UserFacingError('That clinic no longer exists.');
    const [o] = await tx.select().from(organisations).where(eq(organisations.id, clinicId)).for('update');
    if (!o) throw new UserFacingError('That clinic no longer exists.');
    if (o.isDemo) throw new UserFacingError('The demo clinic’s people are made up. Use a demo link.');
    if (o.awaitingClaimSince) throw new UserFacingError('Send this clinic’s claim link instead. It creates the owner’s login.');
    const r = await upsertStaffGrant(tx, o.id, null, checked.value);
    const link = r.hasPassword ? null : await createInvite(tx, { orgId: o.id, userId: r.userId });
    await logOperator(tx, op, 'person.add_owner', { clinic: o, detail: checked.value.fullName ?? input.fullName });
    return { ok: true as const, token: link?.token ?? null, expiresAt: link?.expiresAt ?? null, fullName: input.fullName.trim() };
  });
}
