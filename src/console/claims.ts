import { createHash } from 'node:crypto';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { clinicClaims, memberships, organisations, users } from '@/db/schema';
import { TRIAL_DAYS, trialEnd } from '@/domain/access';
import { businessDate } from '@/domain/dates';
import { isPlausibleEmail, normaliseEmail, type FieldErrors } from '@/domain/staff';
import { hashPassword, MIN_PASSWORD_LENGTH } from '@/lib/auth/password';
import { writeAudit } from '@/services/audit';
import { ensureProvider } from '@/services/providers';
import { isUniqueViolation } from '@/services/util';

/**
 * The owner's side of "prepare, hand over, claim" (ADR-023). Public: the link
 * is the only credential, so it works once, dies in 14 days, and only its hash
 * is stored. Claiming creates the clinic's first and only login.
 */

/** Bump when /terms or /privacy changes in a way owners must agree to again. */
export const TERMS_VERSION = '2026-12-draft';

const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const looksRight = (token: string) => /^[A-Za-z0-9_-]{40,60}$/.test(token);

export async function describeClaim(token: string): Promise<{ clinicName: string; ownerName: string } | null> {
  if (!looksRight(token)) return null;
  const [row] = await getDb()
    .select({ clinicName: organisations.name, ownerName: organisations.contactName, waiting: organisations.awaitingClaimSince })
    .from(clinicClaims)
    .innerJoin(organisations, eq(organisations.id, clinicClaims.clinicId))
    .where(and(eq(clinicClaims.tokenHash, sha(token)), isNull(clinicClaims.usedAt), gt(clinicClaims.expiresAt, new Date())))
    .limit(1);
  return row?.waiting ? { clinicName: row.clinicName, ownerName: row.ownerName ?? '' } : null;
}

export interface ClaimInput {
  token: string;
  fullName: string;
  email: string;
  password: string;
  isDentist: boolean;
  agreed: boolean;
}
export type ClaimResult = { ok: true; orgId: string; userId: string } | { ok: false; error?: string; fieldErrors?: FieldErrors };

const GONE = 'This link has expired or was already used. Ask whoever sent it for a new one.';

export async function redeemClaim(input: ClaimInput): Promise<ClaimResult> {
  const fieldErrors: FieldErrors = {};
  const fullName = input.fullName.trim().replace(/\s+/g, ' ');
  if (fullName.length < 2 || fullName.length > 80) fieldErrors.fullName = 'Enter your name.';
  const email = normaliseEmail(input.email);
  if (!isPlausibleEmail(email)) fieldErrors.email = 'Enter an email like you@clinic.in.';
  if (input.password.length < MIN_PASSWORD_LENGTH) fieldErrors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  if (!input.agreed) fieldErrors.agreed = 'Tick this to continue.';
  if (Object.keys(fieldErrors).length > 0) return { ok: false, fieldErrors };
  if (!looksRight(input.token)) return { ok: false, error: GONE };

  const passwordHash = await hashPassword(input.password);
  try {
    return await getDb().transaction(async (tx) => {
      const now = new Date();
      // Using the link up is the first write, so two tabs can't both win.
      const [claim] = await tx
        .update(clinicClaims)
        .set({ usedAt: now })
        .where(and(eq(clinicClaims.tokenHash, sha(input.token)), isNull(clinicClaims.usedAt), gt(clinicClaims.expiresAt, now)))
        .returning({ clinicId: clinicClaims.clinicId });
      if (!claim) return { ok: false as const, error: GONE };
      const [org] = await tx.select().from(organisations).where(eq(organisations.id, claim.clinicId)).for('update');
      if (!org?.awaitingClaimSince) return { ok: false as const, error: GONE };
      const [u] = await tx.insert(users).values({ orgId: org.id, fullName, email, passwordHash, phone: org.contactPhone }).returning({ id: users.id });
      const userId = u!.id;
      await tx.insert(memberships).values({ orgId: org.id, userId, branchId: null, role: 'owner' });
      if (input.isDentist) await ensureProvider(tx, org.id, userId, null, 'owner_partner');
      await tx
        .update(organisations)
        .set({ awaitingClaimSince: null, claimedAt: now, plan: 'trial', trialEndsOn: trialEnd(businessDate(now), TRIAL_DAYS), termsVersion: TERMS_VERSION })
        .where(eq(organisations.id, org.id));
      await writeAudit(tx, { orgId: org.id, userId }, { action: 'org.claim', entityType: 'organisation', entityId: org.id, after: { termsVersion: TERMS_VERSION, isDentist: input.isDentist } });
      return { ok: true as const, orgId: org.id, userId };
    });
  } catch (err) {
    if (isUniqueViolation(err, 'users_email_unique')) return { ok: false, fieldErrors: { email: 'This email already has a Chairside login. Use a different one for this clinic.' } };
    throw err;
  }
}
