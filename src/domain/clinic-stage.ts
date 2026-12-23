/**
 * Where a clinic has got to, and the one thing to do next (ADR-023). Pure.
 * Worked out from what exists, never stored, so it can't go stale.
 */
import { addDays } from './dates';

export interface StageFacts {
  isDemo: boolean;
  awaitingClaim: boolean;
  /** The current link has run out (only while waiting to be claimed). */
  linkExpired: boolean;
  viewOnly: boolean;
  bills: number;
  lastBillOn: string | null;
  lastClosedOn: string | null;
}

export type Tone = 'good' | 'warn' | 'idle';
export interface Stage {
  key: 'demo' | 'unclaimed' | 'view_only' | 'claimed' | 'first_bill' | 'quiet' | 'running';
  label: string;
  tone: Tone;
  next: string | null;
}

/** A clinic with no closed day in this long has stopped, whatever else it did. */
export const QUIET_AFTER_DAYS = 7;

export function clinicStage(f: StageFacts, today: string): Stage {
  if (f.isDemo) return { key: 'demo', label: 'Demo', tone: 'idle', next: null };
  if (f.awaitingClaim) return { key: 'unclaimed', label: f.linkExpired ? 'Link expired' : 'Not claimed', tone: 'idle', next: f.linkExpired ? 'Send a new link' : 'Ask if the link arrived' };
  if (f.viewOnly) return { key: 'view_only', label: 'View-only', tone: 'warn', next: 'Extend, or turn on a paid plan' };
  if (f.bills === 0) return { key: 'claimed', label: 'Claimed', tone: 'warn', next: 'Help with the first bill' };
  if (!f.lastClosedOn) return { key: 'first_bill', label: 'First bill made', tone: 'warn', next: 'Help close the first day' };
  if (f.lastClosedOn < addDays(today, -QUIET_AFTER_DAYS)) return { key: 'quiet', label: 'Gone quiet', tone: 'warn', next: 'Call the owner' };
  return { key: 'running', label: 'Running', tone: 'good', next: null };
}
