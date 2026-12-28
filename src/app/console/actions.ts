'use server';

import { getContext } from '@/lib/auth';
import { getDb } from '@/db/client';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { qrPath } from '@/lib/qr';
import { UserFacingError } from '@/services/context';
import { confirmConsoleSetup, consoleSignIn, endConsoleSession, startConsoleSetup } from '@/console/auth';
import { CLAIM_DAYS, deleteUnclaimed, prepareClinic, renewClaimLink, setPaused, setPlan, setTrialEnd } from '@/console/clinics';
import { rebuildDemo } from '@/console/demo-build';
import { createDemoLink, revokeDemoLink } from '@/console/demo-links';
import { deleteLead, setLeadStatus, type LeadStatus } from '@/console/leads';
import { clinicBaseUrl } from '@/console/links';
import type { Operator } from '@/console/log';
import { addOwner, setPersonActive, signInLinkFor } from '@/console/people';
import { consoleToken, CONSOLE_COOKIE, getOperator, setConsoleCookie } from '@/console/session';
import { otpauthUrl } from '@/console/totp';
import { displayDate, businessDate } from '@/domain/dates';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { ConsoleResult } from './shared';

const str = (f: FormData, k: string, max = 300) => String(f.get(k) ?? '').slice(0, max);
const until = (d: Date) => displayDate(businessDate(d));

/** Every console action: signed-in operator first, then the work, then an answer that never leaks an internal error. */
async function act(name: string, fn: (op: Operator) => Promise<ConsoleResult>): Promise<ConsoleResult> {
  const op = await getOperator();
  if (!op) return { ok: false, signedOut: true, error: 'You were signed out. Nothing was saved.' };
  try {
    return await fn(op);
  } catch (err) {
    if (err instanceof UserFacingError) return { ok: false, error: err.message };
    console.error(`[console] ${name}: ${err instanceof Error ? err.name : 'unknown'}`);
    return { ok: false, error: 'Something went wrong and nothing was saved. Try again.' };
  }
}

// ─── Getting in ─────────────────────────────────────────────────────────────

export async function consoleSignInAction(form: FormData): Promise<ConsoleResult> {
  try {
    const r = await consoleSignIn(str(form, 'email'), str(form, 'password'), str(form, 'code', 40));
    if (!r.ok) return { ok: false, error: r.error };
    await setConsoleCookie(r.sessionToken);
    return { ok: true, goto: '/console' };
  } catch {
    console.error('[console] sign_in: unexpected error');
    return { ok: false, error: 'Something went wrong. Try again in a minute.' };
  }
}

export async function consoleSignOutAction(): Promise<void> {
  const t = await consoleToken();
  if (t) await endConsoleSession(t);
  (await cookies()).delete(CONSOLE_COOKIE);
  redirect('/console/login');
}

/** Setup needs KS's ordinary Chairside sign-in as well: the page says how to get it. */
async function setupUser() {
  const ctx = await getContext();
  if (!ctx) return null;
  const [u] = await getDb().select({ id: users.id, email: users.email }).from(users).where(eq(users.id, ctx.userId)).limit(1);
  return u?.email ? { id: u.id, email: u.email } : null;
}

export async function startSetupAction(form: FormData): Promise<ConsoleResult> {
  const u = await setupUser();
  if (!u) return { ok: false, error: 'Sign in to Chairside in this browser first, then come back to this page.' };
  const r = await startConsoleSetup(u.id, { currentPassword: str(form, 'currentPassword'), password: str(form, 'password'), confirm: str(form, 'confirm') });
  if (!r.ok) return { ok: false, error: r.error };
  return { ok: true, secret: { qr: qrPath(otpauthUrl(r.secret, r.email)), text: r.secret.replace(/(.{4})/g, '$1 ').trim() } };
}

export async function confirmSetupAction(form: FormData): Promise<ConsoleResult> {
  const u = await setupUser();
  if (!u) return { ok: false, error: 'Sign in to Chairside in this browser first, then come back to this page.' };
  const r = await confirmConsoleSetup(u.email, str(form, 'code', 10));
  if (!r.ok) return { ok: false, error: r.error };
  await setConsoleCookie(r.sessionToken);
  return { ok: true, codes: r.recoveryCodes };
}

// ─── Clinics ────────────────────────────────────────────────────────────────

const claimLink = async (clinic: string, owner: string, phone: string | null, token: string, expiresAt: Date) => {
  const url = `${await clinicBaseUrl()}/claim?token=${token}`;
  return {
    title: `${clinic} is ready to hand over`,
    url,
    phone,
    note: `Works once, until ${until(expiresAt)} (${CLAIM_DAYS} days).`,
    message: `Namaste ${owner}, ${clinic} is ready on Chairside. Open this to set your password and take it over:\n${url}\n\nIt’s yours alone after that. We won’t be able to see your patients.`,
  };
};

export async function prepareClinicAction(form: FormData): Promise<ConsoleResult> {
  return act('clinic.prepare', async (op) => {
    const prices = str(form, 'prices');
    const clinicName = str(form, 'clinicName', 100).trim();
    const ownerName = str(form, 'ownerName', 100).trim();
    const r = await prepareClinic(op, {
      clinicName, ownerName, city: str(form, 'city', 80), state: str(form, 'state', 60), ownerPhone: str(form, 'ownerPhone', 20),
      prices: prices === 'paste' ? 'paste' : prices === 'none' ? 'none' : 'starter', priceText: str(form, 'priceText', 210_000), sameNameOk: form.get('sameNameOk') === '1',
    });
    if (!r.ok) return { ok: false, fieldErrors: r.fieldErrors, ...(r.sameName ? { confirmField: 'sameNameOk' } : {}) };
    const lead = str(form, 'leadId', 40);
    if (lead) await setLeadStatus(op, lead, 'won');
    return { ok: true, link: await claimLink(clinicName, ownerName, str(form, 'ownerPhone', 20).replace(/\D/g, '').slice(-10), r.token, r.expiresAt) };
  });
}

export async function renewClaimAction(form: FormData): Promise<ConsoleResult> {
  return act('clinic.new_link', async (op) => {
    const r = await renewClaimLink(op, str(form, 'clinicId', 40));
    return { ok: true, link: await claimLink(str(form, 'clinicName', 100), str(form, 'ownerName', 100), str(form, 'ownerPhone', 10) || null, r.token, r.expiresAt) };
  });
}
export async function deleteUnclaimedAction(form: FormData): Promise<ConsoleResult> {
  return act('clinic.delete', async (op) => (await deleteUnclaimed(op, str(form, 'clinicId', 40)), { ok: true, goto: '/console' }));
}
export async function trialAction(form: FormData): Promise<ConsoleResult> {
  return act('clinic.trial', async (op) => {
    const endsOn = str(form, 'endsOn', 10);
    await setTrialEnd(op, str(form, 'clinicId', 40), endsOn);
    return { ok: true, message: `Trial now runs to the end of ${displayDate(endsOn)}.` };
  });
}
export async function planAction(form: FormData): Promise<ConsoleResult> {
  return act('clinic.plan', async (op) => {
    const plan = str(form, 'plan') === 'books' ? 'books' : 'pilot';
    const renewsOn = plan === 'books' ? str(form, 'renewsOn', 10) || null : null;
    await setPlan(op, str(form, 'clinicId', 40), plan, renewsOn);
    return { ok: true, message: plan === 'books' ? (renewsOn ? `Paying until ${displayDate(renewsOn)}. The owner sees this date.` : 'Marked as paying, with no renewal date.') : 'Marked as a free pilot. There’s no end date now.' };
  });
}
export async function pauseAction(form: FormData): Promise<ConsoleResult> {
  return act('clinic.pause', async (op) => {
    const pause = form.get('pause') === '1';
    await setPaused(op, str(form, 'clinicId', 40), pause);
    return { ok: true, message: pause ? 'Paused. Everyone there can look but not change anything.' : 'Running again.' };
  });
}

// ─── People ─────────────────────────────────────────────────────────────────

const personLink = async (name: string, phone: string | null, token: string, expiresAt: Date) => {
  const url = `${await clinicBaseUrl()}/setup?token=${token}`;
  return { title: `Sign-in link for ${name}`, url, phone, note: `Works once, for 72 hours, until ${until(expiresAt)}. Send it only to them.`, message: `Namaste ${name}, open this to choose your Chairside password:\n${url}\n\nIt works once and is only for you. Please don’t forward it.` };
};
export async function signInLinkAction(form: FormData): Promise<ConsoleResult> {
  return act('person.link', async (op) => {
    const r = await signInLinkFor(op, str(form, 'userId', 40));
    return { ok: true, link: await personLink(r.fullName, r.phone, r.token, r.expiresAt) };
  });
}
export async function personActiveAction(form: FormData): Promise<ConsoleResult> {
  return act('person.active', async (op) => {
    const on = form.get('on') === '1';
    await setPersonActive(op, str(form, 'userId', 40), on);
    return { ok: true, message: on ? 'Login is on. Make a sign-in link if they need a password.' : 'Login is off, and they’re signed out everywhere.' };
  });
}
export async function addOwnerAction(form: FormData): Promise<ConsoleResult> {
  return act('person.add_owner', async (op) => {
    const r = await addOwner(op, str(form, 'clinicId', 40), { fullName: str(form, 'fullName', 100), email: str(form, 'email', 200) });
    if (!r.ok) return { ok: false, fieldErrors: r.fieldErrors };
    if (!r.token || !r.expiresAt) return { ok: true, message: 'They’re an owner now, and can sign in with the password they already have.' };
    return { ok: true, link: await personLink(r.fullName, null, r.token, r.expiresAt) };
  });
}

// ─── Demo ───────────────────────────────────────────────────────────────────

export async function rebuildDemoAction(): Promise<ConsoleResult> {
  return act('demo.rebuild', async (op) => {
    await rebuildDemo(op);
    return { ok: true, message: 'Fresh demo data is in, ending today.' };
  });
}
export async function demoLinkAction(form: FormData): Promise<ConsoleResult> {
  return act('demo.link', async (op) => {
    const r = await createDemoLink(op, { label: str(form, 'label', 100), staffKey: str(form, 'who', 20), days: Number(str(form, 'days', 3)) });
    const url = `${await clinicBaseUrl()}/try?token=${r.token}`;
    return { ok: true, link: { title: 'Demo link', url, phone: null, note: `Opens the demo clinic until ${until(r.expiresAt)}, as many times as they like.`, message: `Here’s a sample clinic to try on Chairside. Press anything, it’s all made up:\n${url}` } };
  });
}
/** Straight into the demo on this computer: a fresh one-day link, then follow it. */
export async function openDemoAction(form: FormData): Promise<ConsoleResult> {
  return act('demo.open', async (op) => {
    const r = await createDemoLink(op, { label: 'Opened from the console', staffKey: str(form, 'who', 20), days: 1 });
    return { ok: true, goto: `${process.env.ADMIN_HOST ? await clinicBaseUrl() : ''}/try?token=${r.token}` };
  });
}
export async function revokeDemoLinkAction(form: FormData): Promise<ConsoleResult> {
  return act('demo.link_off', async (op) => (await revokeDemoLink(op, str(form, 'id', 40)), { ok: true }));
}

// ─── Website requests ───────────────────────────────────────────────────────

export async function leadStatusAction(form: FormData): Promise<ConsoleResult> {
  return act('lead.status', async (op) => (await setLeadStatus(op, str(form, 'id', 40), str(form, 'status', 12) as LeadStatus), { ok: true }));
}
export async function deleteLeadAction(form: FormData): Promise<ConsoleResult> {
  return act('lead.delete', async (op) => (await deleteLead(op, str(form, 'id', 40)), { ok: true }));
}
