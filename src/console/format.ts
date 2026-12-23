import { businessDate, shortDay } from '@/domain/dates';

/** "Today", "Yesterday" or "Sat 19 Dec". */
export function dayWord(iso: string | null, today = businessDate()): string {
  if (!iso) return 'Never';
  if (iso === today) return 'Today';
  const gap = Math.round((Date.parse(today) - Date.parse(iso)) / 86_400_000);
  return gap === 1 ? 'Yesterday' : shortDay(iso);
}
export function whenWord(d: Date | null, today = businessDate()): string {
  return d ? dayWord(businessDate(d), today) : 'Never';
}
export function dateTime(d: Date): string {
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(d);
}
