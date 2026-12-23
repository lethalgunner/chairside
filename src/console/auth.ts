/**
 * Sign-in for Chairside Admin (ADR-023). Framework-free so tests can call it;
 * src/console/session.ts adds the cookie. Nothing here is shared with clinic
 * sign-in except the password hash and the failure counter.
 *
 * Always two steps: password, then a code from a phone. There is no setting to
 * skip the second one, no "forgot password", and no link that signs you in.
 */
import { createHash, randomBytes } from 'node:crypto';
import { and, count, eq, gt, isNotNull, isNull, lt, or } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { loginFailures, operators, operatorSessions, users } from '@/db/schema';
import { hashPassword, dummyVerify, MIN_PASSWORD_LENGTH, verifyPassword } from '@/lib/auth/password';
import { logOperator, type Operator } from './log';
import { matchTotp, newRecoveryCodes, newTotpSecret, recoveryHash } from './totp';

export const CONSOLE_IDLE_MS = 2 * 60 * 60 * 1000;
export const CONSOLE_MAX_MS = 12 * 60 * 60 * 1000;
const MAX_FAILURES = 5;
const FAILURE_WINDOW_MS = 15 * 60 * 1000;
export const MIN_CONSOLE_PASSWORD = 14;

/**
 * Who may create the first console login: the SHA-256 of KS's email, so the
 * address itself isn't in the code. CONSOLE_OWNER_EMAIL overrides it. This only
 * says whose Chairside login can start the setup; it is not a secret, and the
 * setup also needs that login's password.
 */
const OWNER_EMAIL_HASH = '24d959d4a1dbaf496c5360492741499b363d1d4eacd015074243953c2cfbb340';

const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const generic = 'That didn’t match. Check your email, password and code.';

export function mayStartSetup(email: string, env: NodeJS.ProcessEnv = process.env): boolean {
  const e = email.trim().toLowerCase();
  if (env.CONSOLE_OWNER_EMAIL) return e === env.CONSOLE_OWNER_EMAIL.trim().toLowerCase();
  return sha(e) === OWNER_EMAIL_HASH;
}

/** True until one operator has finished setting up. After that, setup is shut for good. */
export async function consoleNeedsSetup(): Promise<boolean> {
  const [row] = await getDb().select({ n: count() }).from(operators).where(isNotNull(operators.totpConfirmedAt));
  return (row?.n ?? 0) === 0;
}

async function tooMany(key: string): Promise<boolean> {
  const [f] = await getDb()
    .select({ n: count() })
    .from(loginFailures)
    .where(and(eq(loginFailures.email, key), gt(loginFailures.occurredAt, new Date(Date.now() - FAILURE_WINDOW_MS))));
  return (f?.n ?? 0) >= MAX_FAILURES;
}
const fail = (key: string) => getDb().insert(loginFailures).values({ email: key });

/**
 * First-time setup, step 1. The caller is signed in to Chairside as
 * `clinicUserId`; they prove it's them with that password, choose a different
 * one for the console, and get a secret to scan. Nothing works until step 2.
 */
export async function startConsoleSetup(
  clinicUserId: string,
  input: { currentPassword: string; password: string; confirm: string },
): Promise<{ ok: true; secret: string; email: string } | { ok: false; error: string }> {
  if (!(await consoleNeedsSetup())) return { ok: false, error: 'Chairside Admin is already set up. Sign in instead.' };
  const db = getDb();
  const [u] = await db.select().from(users).where(eq(users.id, clinicUserId)).limit(1);
  if (!u?.email || !u.active || !u.passwordHash || !mayStartSetup(u.email)) return { ok: false, error: 'This login can’t set up Chairside Admin.' };
  const key = `console-setup:${u.email}`;
  if (await tooMany(key)) return { ok: false, error: 'Too many attempts. Try again in 15 minutes.' };
  if (!(await verifyPassword(input.currentPassword, u.passwordHash))) {
    await fail(key);
    return { ok: false, error: 'Your current Chairside password isn’t right.' };
  }
  if (input.password.length < Math.max(MIN_CONSOLE_PASSWORD, MIN_PASSWORD_LENGTH)) return { ok: false, error: `Use at least ${MIN_CONSOLE_PASSWORD} characters for the new password.` };
  if (input.password !== input.confirm) return { ok: false, error: 'The two new passwords don’t match.' };
  if (input.password === input.currentPassword) return { ok: false, error: 'Use a different password from your clinic login.' };
  const secret = newTotpSecret();
  const passwordHash = await hashPassword(input.password);
  await db
    .insert(operators)
    .values({ email: u.email, fullName: u.fullName, passwordHash, totpSecret: secret })
    // Starting again before finishing replaces the half-made login, never a finished one.
    .onConflictDoUpdate({ target: operators.email, set: { passwordHash, totpSecret: secret }, setWhere: isNull(operators.totpConfirmedAt) });
  return { ok: true, secret, email: u.email };
}

/** Setup, step 2: the first right code from the phone. Returns recovery codes, shown once, and signs in. */
export async function confirmConsoleSetup(
  email: string,
  code: string,
  now = new Date(),
): Promise<{ ok: true; recoveryCodes: string[]; sessionToken: string } | { ok: false; error: string }> {
  const key = `console-setup:${email}`;
  if (await tooMany(key)) return { ok: false, error: 'Too many attempts. Try again in 15 minutes.' };
  const db = getDb();
  const [op] = await db.select().from(operators).where(and(eq(operators.email, email), isNull(operators.totpConfirmedAt))).limit(1);
  const step = op ? matchTotp(op.totpSecret, code, now, null) : null;
  if (!op || step === null) {
    await fail(key);
    return { ok: false, error: 'That code isn’t right. Type the newest one from your app.' };
  }
  const { codes, hashes } = newRecoveryCodes();
  const done = await db
    .update(operators)
    .set({ totpConfirmedAt: now, totpLastStep: step, recoveryHashes: hashes })
    .where(and(eq(operators.id, op.id), isNull(operators.totpConfirmedAt)))
    .returning({ id: operators.id });
  if (done.length === 0) return { ok: false, error: 'Chairside Admin is already set up. Sign in instead.' };
  await logOperator(db, op, 'console.setup');
  return { ok: true, recoveryCodes: codes, sessionToken: await newSession(op.id) };
}

/** Email, password and code together. One answer for every kind of wrong, so nothing is learned by guessing. */
export async function consoleSignIn(emailRaw: string, password: string, code: string, now = new Date()): Promise<{ ok: true; sessionToken: string; recoveryLeft: number | null } | { ok: false; error: string }> {
  const email = emailRaw.trim().toLowerCase().slice(0, 200);
  const key = `console:${email}`;
  if (!email || !password) return { ok: false, error: generic };
  if (await tooMany(key)) return { ok: false, error: 'Too many attempts. Try again in 15 minutes.' };
  const db = getDb();
  const [op] = await db.select().from(operators).where(eq(operators.email, email)).limit(1);
  const usable = op && op.active && op.totpConfirmedAt ? op : null;
  const passwordOk = usable ? await verifyPassword(password, usable.passwordHash) : (await dummyVerify(password), false);
  if (!usable || !passwordOk) {
    await fail(key);
    return { ok: false, error: generic };
  }
  const step = matchTotp(usable.totpSecret, code, now, usable.totpLastStep);
  if (step !== null) {
    // The condition makes one code work once even if two requests arrive together.
    const claimed = await db
      .update(operators)
      .set({ totpLastStep: step })
      .where(and(eq(operators.id, usable.id), or(isNull(operators.totpLastStep), lt(operators.totpLastStep, step))))
      .returning({ id: operators.id });
    if (claimed.length === 0) return { ok: false, error: generic };
    await db.delete(loginFailures).where(eq(loginFailures.email, key));
    await logOperator(db, usable, 'console.sign_in');
    return { ok: true, sessionToken: await newSession(usable.id), recoveryLeft: null };
  }
  const hash = recoveryHash(code);
  const left = await db.transaction(async (tx) => {
    const [row] = await tx.select({ h: operators.recoveryHashes }).from(operators).where(eq(operators.id, usable.id)).for('update');
    if (!row || !row.h.includes(hash)) return null;
    const rest = row.h.filter((h) => h !== hash);
    await tx.update(operators).set({ recoveryHashes: rest }).where(eq(operators.id, usable.id));
    await logOperator(tx, usable, 'console.sign_in_recovery', { detail: `${rest.length} recovery codes left` });
    return rest.length;
  });
  if (left === null) {
    await fail(key);
    return { ok: false, error: generic };
  }
  await db.delete(loginFailures).where(eq(loginFailures.email, key));
  return { ok: true, sessionToken: await newSession(usable.id), recoveryLeft: left };
}

async function newSession(operatorId: string): Promise<string> {
  const token = randomBytes(32).toString('base64url');
  const db = getDb();
  await db.insert(operatorSessions).values({ idHash: sha(token), operatorId });
  await db.delete(operatorSessions).where(lt(operatorSessions.createdAt, new Date(Date.now() - CONSOLE_MAX_MS)));
  return token;
}

/** The operator behind a cookie. Two idle hours, or twelve hours in all, ends it. */
export async function operatorFromToken(token: string | undefined, now = new Date()): Promise<Operator | null> {
  if (!token || token.length > 100) return null;
  const db = getDb();
  const [row] = await db
    .select({ op: operators, s: operatorSessions })
    .from(operatorSessions)
    .innerJoin(operators, eq(operators.id, operatorSessions.operatorId))
    .where(
      and(
        eq(operatorSessions.idHash, sha(token)),
        gt(operatorSessions.lastSeenAt, new Date(now.getTime() - CONSOLE_IDLE_MS)),
        gt(operatorSessions.createdAt, new Date(now.getTime() - CONSOLE_MAX_MS)),
        eq(operators.active, true),
      ),
    )
    .limit(1);
  if (!row || !row.op.totpConfirmedAt) return null;
  if (now.getTime() - row.s.lastSeenAt.getTime() > 60_000) {
    await db.update(operatorSessions).set({ lastSeenAt: now }).where(eq(operatorSessions.idHash, row.s.idHash));
  }
  return { id: row.op.id, fullName: row.op.fullName, email: row.op.email };
}

export async function endConsoleSession(token: string): Promise<void> {
  await getDb().delete(operatorSessions).where(eq(operatorSessions.idHash, sha(token)));
}
