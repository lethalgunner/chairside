/**
 * The public help centre (/help): its categories, which article the "?" on
 * each screen opens, and What's new. Articles are in src/content/help/*.md,
 * so they ship with the release they describe.
 */

export const HELP_CATEGORIES = [
  { id: 'start', title: 'Getting started', sub: 'First day, first password, moving over' },
  { id: 'desk', title: 'Front desk', sub: 'Patients, appointments and the waiting room' },
  { id: 'money', title: 'Bills and payments', sub: 'From making a bill to closing the day' },
  { id: 'clinical', title: 'For doctors', sub: 'Plans, prescriptions and leave' },
  { id: 'messages', title: 'WhatsApp reminders', sub: 'Sending them, and choosing what they say' },
  { id: 'stock', title: 'Stock', sub: 'Medicines and clinic supplies' },
  { id: 'reports', title: 'Reports and your data', sub: 'The numbers, GST papers and downloads' },
  { id: 'settings', title: 'Settings', sub: 'For owners: team, prices, branches and more' },
  { id: 'help', title: 'When something is wrong', sub: 'Messages explained, privacy, and what is missing' },
] as const;

/**
 * Which article the "?" opens, by address. Longest match wins; a screen with
 * no entry opens the help home. help.test.ts fails if a screen is missing.
 */
export const SCREEN_HELP: Record<string, string> = {
  '/': 'dashboard',
  '/appointments': 'book-appointments',
  '/appointments/leave': 'doctor-leave',
  '/bills/new': 'make-a-bill',
  '/day-close': 'close-the-day',
  '/gst': 'gst-papers',
  '/invoices': 'make-a-bill',
  '/invoices/[id]': 'cancel-a-bill-or-payment',
  '/invoices/[id]/print': 'print-and-share',
  '/messages': 'todays-messages',
  '/patients': 'find-and-edit-patients',
  '/patients/new': 'register-a-patient',
  '/plans': 'treatment-plans',
  '/prescriptions': 'prescriptions',
  '/queue': 'waiting-room',
  '/recalls': 'come-back-reminders',
  '/receipts': 'cancel-a-bill-or-payment',
  '/receipts/new': 'take-a-payment',
  '/receivables': 'money-owed',
  '/scorecard': 'pilot-scorecard',
  '/settings': 'set-up-your-clinic',
  '/settings/branches': 'branches',
  '/settings/catalogue': 'price-list',
  '/settings/clinic': 'clinic-settings',
  '/settings/doctors': 'doctors-and-hours',
  '/settings/export': 'export-your-data',
  '/settings/import': 'bring-your-data',
  '/settings/medicines': 'medicines-and-templates',
  '/settings/print': 'bill-header',
  '/settings/reminders': 'set-up-reminders',
  '/settings/team': 'team-and-roles',
  '/settings/plan': 'plan-and-contact',
  '/settings/activity': 'activity',
  '/settings/bills': 'real-bills',
  '/account': 'my-account',
  '/start': 'set-up-your-clinic',
  '/stock': 'stock',
  '/unbilled': 'done-not-billed',
};

const parts = (p: string) => p.split('/').filter(Boolean);

/** The article for a screen's address, or null when none fits. */
export function helpForPath(pathname: string): string | null {
  const at = parts(pathname);
  let best: { slug: string; score: number } | null = null;
  for (const [pattern, slug] of Object.entries(SCREEN_HELP)) {
    const pat = parts(pattern);
    if (pat.length === 0 ? at.length > 0 : pat.length > at.length || !pat.every((s, i) => s === '[id]' || s === at[i])) continue;
    // Longer patterns win; at the same length an exact word beats [id].
    const score = pat.length * 10 - pat.filter((s) => s === '[id]').length;
    if (!best || score > best.score) best = { slug, score };
  }
  return best?.slug ?? null;
}

/** Old in-page links (/help#reminders) from before the help centre, so saved links still land. */
export const OLD_HELP_ANCHORS: Record<string, string> = {
  register: 'register-a-patient',
  bill: 'make-a-bill',
  payment: 'take-a-payment',
  appointments: 'book-appointments',
  reminders: 'todays-messages',
  dayclose: 'close-the-day',
  import: 'bring-your-data',
  signin: 'sign-in',
};

export interface ReleaseNote {
  id: string;
  date: string;
  items: string[];
}

/** Newest first. */
export const WHATS_NEW: ReleaseNote[] = [
  {
    id: '2026-12-basics',
    date: '2026-12-28',
    items: [
      'Real bills: the owner can now switch off “test bill” in Settings → Real bills.',
      'Your clinic’s name is at the top of every screen, and its workspace ID at the bottom of the menu.',
      'Settings → Plan shows what you have, what it costs and how to reach us. Settings → Activity shows who did what.',
      'Press your name in the menu to change your own password.',
      'Search bills by number, patient or phone, and see only the unpaid ones.',
      'Branches and Bill header now show what you’ve saved, with Edit beside each.',
      'On a phone the menu is one button, so the page starts near the top.',
    ],
  },
  {
    id: '2026-12-trial',
    date: '2026-12-23',
    items: [
      'New clinics start from a private link: check the name, choose a password, and the clinic is ready.',
      'A free trial lasts 14 days. When it ends you can still see and download everything; nothing is deleted.',
    ],
  },
  {
    id: '2026-12-help',
    date: '2026-12-23',
    items: [
      'A full help centre: search it, or press ? at the top of any screen for help with that screen.',
      'If Chairside is updated while a page is open, it now asks you to reload instead of blaming the internet.',
      'A discount no longer needs a reason. You can still add one.',
      'Printed bills show the tooth on its own line, and leave out HSN/SAC when nothing on the bill has GST.',
    ],
  },
  {
    id: '2026-11-s9',
    date: '2026-11-10',
    items: [
      'Bring your data: import patients and coming appointments from Excel or CSV, with a dry run first.',
      'Split payment: part cash, part UPI in one go.',
      'This help page.',
    ],
  },
  {
    id: '2026-11-s8',
    date: '2026-11-10',
    items: [
      'Reminders your way: choose when patients get WhatsApp reminders and write the wording (Settings → Reminders); the desk sends them from Messages.',
      'Doctor leave: block days off and see which bookings to move.',
      'Discount limits per role (Settings → Clinic).',
      'Each treatment can have its appointment length and a come-back gap; come-back gaps are a clinic setting.',
      '“₹ due” beside patients on Appointments and in the waiting room.',
    ],
  },
  {
    id: '2026-11-s7',
    date: '2026-11-09',
    items: ['Add a branch yourself (Settings → Branches).', 'Turn off the parallel-run parts once you stop using the old software (Settings → Clinic).', 'Getting started checklist for new clinics.'],
  },
];
