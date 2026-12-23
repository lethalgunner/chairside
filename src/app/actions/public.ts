'use server';

import { redirect } from 'next/navigation';
import { claimAndSignIn, enterDemoAndSignIn } from '@/lib/auth';
import { submitLead } from '@/console/leads';

const str = (f: FormData, k: string, max = 300) => String(f.get(k) ?? '').slice(0, max);
type Answer = { ok: boolean; error?: string; fieldErrors?: Record<string, string> };
const BROKE = 'Something went wrong. Nothing was saved. Try again in a minute.';

/** Anyone holding a hand-over link (ADR-023). The link is the credential; redeemClaim checks everything. */
export async function claimAction(form: FormData): Promise<Answer> {
  try {
    return await claimAndSignIn({ token: str(form, 'token', 100), fullName: str(form, 'fullName', 100), email: str(form, 'email', 200), password: str(form, 'password'), isDentist: form.get('isDentist') === 'on', agreed: form.get('agreed') === 'on' });
  } catch {
    console.error('[action] public.claim: unexpected error');
    return { ok: false, error: BROKE };
  }
}

/** A button, not the link itself: WhatsApp opens links to preview them, and that mustn't sign anyone in. */
export async function openDemoLinkAction(form: FormData): Promise<void> {
  const ok = await enterDemoAndSignIn(str(form, 'token', 60));
  redirect(ok ? '/' : '/try?gone=1');
}

export async function bookDemoAction(form: FormData): Promise<Answer> {
  try {
    return await submitLead({ fullName: str(form, 'fullName'), clinicName: str(form, 'clinicName'), city: str(form, 'city'), phone: str(form, 'phone', 20), chairs: str(form, 'chairs', 30), note: str(form, 'note', 600), agreed: form.get('agreed') === 'on', website: str(form, 'website', 50) });
  } catch {
    console.error('[action] public.lead: unexpected error');
    return { ok: false, error: BROKE };
  }
}
