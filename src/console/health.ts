import { and, count, desc, eq, gt, isNotNull, sql } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { loginFailures, organisations, systemChecks } from '@/db/schema';
import { signupEnabled } from '@/domain/signup';
import { emailConfigured } from '@/lib/email';
import { toInt } from '@/services/util';

export type HealthState = 'good' | 'attention' | 'off';
export interface HealthItem {
  key: string;
  label: string;
  state: HealthState;
  value: string;
  /** What it means or what to do, when it isn't plainly fine. */
  note?: string;
}

/** Supabase's free plan stops accepting writes at 500 MB. */
const FREE_PLAN_BYTES = 500 * 1024 * 1024;
export const BACKUP_STALE_HOURS = 36;

export interface HealthFacts {
  dbMs: number;
  dbBytes: number;
  bypassesIsolation: boolean;
  backup: { ok: boolean; at: Date; detail: string | null } | null;
  failedSignIns24h: number;
  email: boolean;
  signup: boolean;
  /** Clinics whose owner has switched to real bills (ADR-024). */
  realBillClinics: number;
  version: string | null;
}

/** Turn the facts into lines. Pure, so each rule can be tested without a server. */
export function healthItems(f: HealthFacts, now: Date): HealthItem[] {
  const pct = Math.round((f.dbBytes / FREE_PLAN_BYTES) * 100);
  const hours = f.backup ? (now.getTime() - f.backup.at.getTime()) / 3_600_000 : Infinity;
  const ist = (d: Date) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(d);
  return [
    { key: 'db', label: 'Site and database', state: f.dbMs < 1500 ? 'good' : 'attention', value: `Up, answered in ${f.dbMs} ms`, ...(f.dbMs < 1500 ? {} : { note: 'Slower than usual. If it stays like this, check Supabase.' }) },
    f.backup === null
      ? { key: 'backup', label: 'Nightly backup', state: 'attention', value: 'Never reported', note: 'The data is not backed up until this turns green. Add the BACKUP_PASSPHRASE secret in GitHub, then run “Nightly backup” once.' }
      : !f.backup.ok
        ? { key: 'backup', label: 'Nightly backup', state: 'attention', value: `Failed ${ist(f.backup.at)}`, note: 'Open the last “Nightly backup” run in GitHub to see why.' }
        : { key: 'backup', label: 'Nightly backup', state: hours <= BACKUP_STALE_HOURS ? 'good' : 'attention', value: `Worked ${ist(f.backup.at)}${f.backup.detail ? ` · ${f.backup.detail}` : ''}`, ...(hours <= BACKUP_STALE_HOURS ? {} : { note: 'Nothing for more than a day and a half. GitHub pauses scheduled jobs on quiet repositories.' }) },
    {
      key: 'isolation',
      label: 'Clinics kept apart by the database',
      state: f.bypassesIsolation ? 'attention' : 'good',
      value: f.bypassesIsolation ? 'Not switched on yet' : 'On',
      ...(f.bypassesIsolation ? { note: 'The app keeps clinics apart, but the database doesn’t enforce it yet (LET-152). Don’t give Chairside to a clinic outside the family until this is on.' } : {}),
    },
    { key: 'space', label: 'Database size', state: pct < 70 ? 'good' : 'attention', value: `${(f.dbBytes / 1048576).toFixed(0)} MB, ${pct}% of the free plan`, ...(pct < 70 ? {} : { note: 'Move to a paid Supabase plan before this reaches 100%.' }) },
    { key: 'failures', label: 'Failed sign-ins, last 24 hours', state: f.failedSignIns24h < 50 ? 'good' : 'attention', value: String(f.failedSignIns24h), ...(f.failedSignIns24h < 50 ? {} : { note: 'Unusually many. Five wrong tries already lock an email for 15 minutes.' }) },
    { key: 'email', label: 'Password emails', state: f.email ? 'good' : 'off', value: f.email ? 'On' : 'Off', ...(f.email ? {} : { note: 'Until an email service is set up, forgotten passwords need a link from the owner or from People here.' }) },
    { key: 'bills', label: 'Bill numbers', state: 'off', value: f.realBillClinics === 0 ? 'Every clinic is on test bills' : `${f.realBillClinics} ${f.realBillClinics === 1 ? 'clinic is' : 'clinics are'} on real bills`, note: 'Each owner switches in Settings → Real bills. Clinics registered for GST can’t until your CA signs off.' },
    { key: 'signup', label: 'Public sign-up', state: 'off', value: f.signup ? 'Open' : 'Closed', note: f.signup ? undefined : 'Only you can add a clinic.' },
    { key: 'version', label: 'Running version', state: 'off', value: f.version ?? 'Local build' },
  ];
}

export async function getHealth(now = new Date()): Promise<HealthItem[]> {
  const db = getDb();
  const t = Date.now();
  await db.execute(sql`select 1`);
  const dbMs = Date.now() - t;
  const [size, iso, backup, fails, real] = await Promise.all([
    db.execute(sql`select pg_database_size(current_database()) as n`),
    // Superuser, BYPASSRLS, or owning the tables without FORCE all skip the policies.
    db.execute(sql`select (r.rolsuper or r.rolbypassrls or pg_has_role(current_user, c.relowner, 'usage')) as b from pg_roles r, pg_class c where r.rolname = current_user and c.oid = 'public.patients'::regclass`),
    db.select().from(systemChecks).where(eq(systemChecks.kind, 'backup')).orderBy(desc(systemChecks.at)).limit(1),
    db.select({ n: count() }).from(loginFailures).where(gt(loginFailures.occurredAt, new Date(now.getTime() - 86_400_000))),
    db.select({ n: count() }).from(organisations).where(and(isNotNull(organisations.realBillsFrom), eq(organisations.isDemo, false))),
  ]);
  const b = backup[0];
  return healthItems(
    {
      dbMs,
      dbBytes: toInt((size as unknown as { n: unknown }[])[0]?.n),
      bypassesIsolation: (iso as unknown as { b: boolean }[])[0]?.b !== false,
      backup: b ? { ok: b.ok, at: b.at, detail: b.detail } : null,
      failedSignIns24h: fails[0]?.n ?? 0,
      email: emailConfigured(),
      signup: signupEnabled(),
      realBillClinics: real[0]?.n ?? 0,
      version: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? null,
    },
    now,
  );
}
