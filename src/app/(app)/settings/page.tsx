import Link from 'next/link';
import { requireContext } from '@/lib/auth';
import { hasAnySettings, settingsAccess } from '@/services/settings';
import { Empty, PageHead } from '@/components/ui';

const GROUPS = [
  { title: 'Your clinic', items: [
    { key: 'clinic', href: '/settings/clinic', title: 'Clinic', sub: 'Name, discount limits and come-back gaps.' },
    { key: 'branches', href: '/settings/branches', title: 'Branches', sub: 'Address, phone, GST, cash drawer and UPI ID for each branch.' },
    { key: 'plan', href: '/settings/plan', title: 'Plan', sub: 'What you have, what it costs, your workspace ID, and how to reach us.' },
  ] },
  { title: 'People', items: [
    { key: 'team', href: '/settings/team', title: 'Team', sub: 'Who can sign in and what they can do.' },
    { key: 'doctors', href: '/settings/doctors', title: 'Doctors', sub: 'Profiles, registration numbers, working hours and calendar links.' },
    { key: 'activity', href: '/settings/activity', title: 'Activity', sub: 'Who did what, and when.' },
  ] },
  { title: 'Bills and treatments', items: [
    { key: 'catalogue', href: '/settings/catalogue', title: 'Price list', sub: 'Treatments and products, their prices and GST.' },
    { key: 'print', href: '/settings/print', title: 'Bill header', sub: 'Logo, address and footer on bills, estimates and prescriptions.' },
    { key: 'realBills', href: '/settings/bills', title: 'Real bills', sub: 'Switch from test bills to real ones.' },
    { key: 'medicines', href: '/settings/medicines', title: 'Medicines and templates', sub: 'The medicine list, and ready sets for each treatment.' },
  ] },
  { title: 'Messages', items: [
    { key: 'reminders', href: '/settings/reminders', title: 'Reminders', sub: 'When patients get a WhatsApp message, and what it says.' },
  ] },
  { title: 'Your data', items: [
    { key: 'import', href: '/settings/import', title: 'Bring your data', sub: 'Patients and coming appointments from Excel or CSV.' },
    { key: 'export', href: '/settings/export', title: 'Export my data', sub: 'Patients, bills and payments as spreadsheets.' },
  ] },
] as const;

export default async function SettingsPage() {
  const ctx = await requireContext();
  const access = settingsAccess(ctx);
  if (!hasAnySettings(access)) {
    return (
      <>
        <PageHead title="Settings" />
        <Empty>You don’t have access to settings.</Empty>
      </>
    );
  }
  return (
    <>
      <PageHead title="Settings" sub="Changes here are recorded with your name." />
      {access.clinic ? <p className="small"><Link className="link" href="/start">Getting started checklist</Link></p> : null}
      <div className="settings-groups">
        {GROUPS.map((g) => {
          const items = g.items.filter((x) => access[x.key]);
          return items.length ? (
            <section key={g.title} className="card" aria-label={g.title}>
              <header><h2>{g.title}</h2></header>
              <ul className="plain settings-list">
                {items.map((x) => (
                  <li key={x.key}>
                    <Link className="link" href={x.href}>{x.title}</Link>
                    <div className="muted small">{x.sub}</div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null;
        })}
      </div>
    </>
  );
}
