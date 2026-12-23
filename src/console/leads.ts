import { and, count, desc, eq, gt } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { leads } from '@/db/schema';
import { normaliseIndianMobile } from '@/domain/phone';
import type { FieldErrors } from '@/domain/staff';
import { isUuid } from '@/services/util';
import { logOperator, type Operator } from './log';

/** "Book a demo" on the website. Public, so it is small, capped and never echoes anything back. */
export const LEAD_CHAIRS = ['1', '2 to 4', '5 or more', 'More than one branch'] as const;
export const LEAD_STATUSES = ['new', 'contacted', 'won', 'closed'] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];
const PER_PHONE_PER_DAY = 3;
const TOTAL_PER_DAY = 200;

export interface LeadInput {
  fullName: string;
  clinicName: string;
  city: string;
  phone: string;
  chairs: string;
  note: string;
  agreed: boolean;
  /** Hidden box people never see. Anything in it means a bot. */
  website: string;
}

export async function submitLead(input: LeadInput): Promise<{ ok: true } | { ok: false; fieldErrors?: FieldErrors; error?: string }> {
  if (input.website.trim() !== '') return { ok: true };
  const clean = (s: string, max: number) => s.trim().replace(/\s+/g, ' ').slice(0, max);
  const v = { fullName: clean(input.fullName, 80), clinicName: clean(input.clinicName, 80), city: clean(input.city, 60), note: input.note.trim().slice(0, 500) };
  const fieldErrors: FieldErrors = {};
  if (v.fullName.length < 2) fieldErrors.fullName = 'Enter your name.';
  if (v.clinicName.length < 2) fieldErrors.clinicName = 'Enter your clinic’s name.';
  if (v.city.length < 2) fieldErrors.city = 'Enter your city.';
  const phone = normaliseIndianMobile(input.phone);
  if (!phone) fieldErrors.phone = 'Enter a 10-digit Indian mobile number.';
  if (!input.agreed) fieldErrors.agreed = 'Tick this so we may contact you.';
  if (!phone || Object.keys(fieldErrors).length > 0) return { ok: false, fieldErrors };
  const db = getDb();
  const since = new Date(Date.now() - 86_400_000);
  const [mine] = await db.select({ n: count() }).from(leads).where(and(eq(leads.phone, phone), gt(leads.createdAt, since)));
  if ((mine?.n ?? 0) >= PER_PHONE_PER_DAY) return { ok: true };
  const [all] = await db.select({ n: count() }).from(leads).where(gt(leads.createdAt, since));
  if ((all?.n ?? 0) >= TOTAL_PER_DAY) return { ok: false, error: 'We’re getting a lot of requests. Please try again tomorrow.' };
  await db.insert(leads).values({ ...v, phone, chairs: (LEAD_CHAIRS as readonly string[]).includes(input.chairs) ? input.chairs : null, note: v.note || null });
  return { ok: true };
}

export async function listLeads() {
  return getDb().select().from(leads).orderBy(desc(leads.createdAt)).limit(200);
}
export async function getLead(id: string) {
  if (!isUuid(id)) return null;
  const [l] = await getDb().select().from(leads).where(eq(leads.id, id)).limit(1);
  return l ?? null;
}
export async function countNewLeads(): Promise<number> {
  const [r] = await getDb().select({ n: count() }).from(leads).where(eq(leads.status, 'new'));
  return r?.n ?? 0;
}
export async function setLeadStatus(op: Operator, id: string, status: LeadStatus): Promise<void> {
  if (!isUuid(id) || !LEAD_STATUSES.includes(status)) return;
  await getDb().update(leads).set({ status }).where(eq(leads.id, id));
  await logOperator(getDb(), op, 'lead.status', { detail: status });
}
/** Remove someone's details for good, e.g. because they asked. */
export async function deleteLead(op: Operator, id: string): Promise<void> {
  if (!isUuid(id)) return;
  await getDb().delete(leads).where(eq(leads.id, id));
  await logOperator(getDb(), op, 'lead.delete');
}
