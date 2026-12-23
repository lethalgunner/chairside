/**
 * Whether a clinic can add and change things, or only look (ADR-023). Pure.
 *
 * View-only never deletes or hides anything: staff still sign in, see every
 * patient, bill and report, and the owner can still export the lot. It is
 * decided here from the clinic row each time, so nothing has to run at
 * midnight for a trial to end.
 */
import { addDays } from './dates';

export type Plan = 'pilot' | 'trial' | 'books' | 'demo';
export const TRIAL_DAYS = 14;

export const PLAN_LABEL: Record<Plan, string> = {
  pilot: 'Pilot (free)',
  trial: 'Trial',
  books: 'Paying',
  demo: 'Demo',
};

export interface AccessRow {
  plan: string;
  /** Last day of the trial, inclusive (IST business date). */
  trialEndsOn: string | null;
  pausedAt: Date | null;
}

export type Access =
  | { mode: 'full'; trialDaysLeft: number | null }
  | { mode: 'view_only'; why: 'trial_ended' | 'paused' };

export function clinicAccess(row: AccessRow, today: string): Access {
  if (row.pausedAt) return { mode: 'view_only', why: 'paused' };
  if (row.plan !== 'trial' || !row.trialEndsOn) return { mode: 'full', trialDaysLeft: null };
  if (today > row.trialEndsOn) return { mode: 'view_only', why: 'trial_ended' };
  const days = Math.round((Date.parse(`${row.trialEndsOn}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000);
  return { mode: 'full', trialDaysLeft: days + 1 };
}

/** A trial that starts today runs 14 days, today included. */
export function trialEnd(today: string, days = TRIAL_DAYS): string {
  return addDays(today, days - 1);
}
