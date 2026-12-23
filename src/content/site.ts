/**
 * What the website says about price, contact and who we are, in one place.
 * RULE: nothing on the website may describe something Chairside can't do today
 * unless it is under a "not yet" or "coming" heading. site.test.ts checks the
 * claims that are easiest to get wrong.
 */
export const SITE = {
  name: 'Chairside',
  /** Fill in before the first clinic outside the family. Shown on /privacy and /terms when set. */
  legalName: null as string | null,
  contactEmail: null as string | null,
  updated: '23 December 2026',
  pricePerBranchYear: 10_000,
  whatsappPricePerBranchYear: 24_000,
  trialDays: 14,
} as const;

export const SITE_NAV = [
  { href: '/features', label: 'What it does' },
  { href: '/pricing', label: 'Price' },
  { href: '/security', label: 'Your data' },
  { href: '/help', label: 'Help' },
] as const;

export const SITE_PAGES = ['/welcome', '/features', '/pricing', '/security', '/demo', '/privacy', '/terms'] as const;

/** Search engines may list the website only once it has its own address. */
export function siteIndexed(env: NodeJS.ProcessEnv = process.env): boolean {
  return !!env.SITE_HOST;
}
export function siteUrl(env: NodeJS.ProcessEnv = process.env): string {
  return env.SITE_HOST ? `https://${env.SITE_HOST}` : env.APP_URL?.replace(/\/$/, '') ?? 'https://chairside-pi.vercel.app';
}

export interface FeatureGroup {
  title: string;
  lead: string;
  items: { name: string; text: string; help: string }[];
}
/** Everything here exists today. `help` is the article that explains it, so a claim with no article fails the test. */
export const FEATURES: FeatureGroup[] = [
  {
    title: 'Front desk',
    lead: 'From the first call to the last bill.',
    items: [
      { name: 'Appointments', text: 'A diary for each doctor that won’t let two patients take the same slot.', help: 'book-appointments' },
      { name: 'Waiting room', text: 'Token numbers, who is in the chair, and how long people have waited.', help: 'waiting-room' },
      { name: 'Bills', text: 'Pick treatments from your own price list. GST works itself out, line by line.', help: 'make-a-bill' },
      { name: 'Payments', text: 'Cash, card, UPI, or part now and part later. A UPI code for the exact amount.', help: 'take-a-payment' },
      { name: 'Reminders', text: 'Messages line up by your rules. The desk taps Send from the clinic’s own WhatsApp.', help: 'todays-messages' },
      { name: 'Come-back dates', text: 'A list of who is due for a cleaning or check-up, and who is late.', help: 'come-back-reminders' },
    ],
  },
  {
    title: 'Doctors',
    lead: 'Less typing between patients.',
    items: [
      { name: 'Treatment plans', text: 'Agree the price once, print the estimate, tick off each sitting.', help: 'treatment-plans' },
      { name: 'Prescriptions', text: 'Your usual medicines in one tap, with allergies shown before you sign.', help: 'prescriptions' },
      { name: 'Your own hours', text: 'Different days at different branches, time off, and your diary on your phone’s calendar.', help: 'doctors-and-hours' },
    ],
  },
  {
    title: 'Money',
    lead: 'Know it’s right before you go home.',
    items: [
      { name: 'Done, not billed', text: 'Every treatment that was done and never made it to a bill.', help: 'done-not-billed' },
      { name: 'Day close', text: 'Count the drawer against what Chairside expected. A difference needs a reason.', help: 'close-the-day' },
      { name: 'Money owed', text: 'Who owes what, for how long, with a polite reminder ready to send.', help: 'money-owed' },
      { name: 'GST working papers', text: 'The month’s exempt and taxable amounts by code, ready for your CA to check.', help: 'gst-papers' },
      { name: 'Discounts', text: 'Set how much each role may give away. Above that, it needs someone senior.', help: 'discounts' },
    ],
  },
  {
    title: 'Owner',
    lead: 'One login, every branch.',
    items: [
      { name: 'Today, at a glance', text: 'Billed, collected, missed and owed, for each branch and all together.', help: 'dashboard' },
      { name: 'Who can do what', text: 'Eight roles, from front desk to accountant. Each person sees only their part.', help: 'team-and-roles' },
      { name: 'Stock', text: 'What’s on the shelf, what’s running low, and what’s about to expire.', help: 'stock' },
      { name: 'Your data is yours', text: 'Download all of it whenever you like.', help: 'export-your-data' },
    ],
  },
];

/** Said out loud, so nobody buys on a guess. Kept in step with the help article “What Chairside doesn’t do yet”. */
export const NOT_YET = ['Refunds', 'Tooth charts, X-rays and clinical notes', 'Lab orders', 'Patients booking for themselves', 'Sending WhatsApp messages without a tap', 'Working without internet'] as const;
