import { requireOperator } from '@/console/session';
import { countNewLeads } from '@/console/leads';
import { consoleSignOutAction } from '../actions';
import { ConsoleNav } from '../ui';

export default async function ConsoleLayout({ children }: { children: React.ReactNode }) {
  const op = await requireOperator();
  const fresh = await countNewLeads();
  return (
    <div className="shell">
      <a className="skip-link" href="#main">Skip to content</a>
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark" aria-hidden="true">C</span><span className="brand-name">Chairside Admin</span></div>
        <ConsoleNav items={[
          { href: '/console', label: 'Clinics' },
          { href: '/console/requests', label: 'Demo requests', count: fresh },
          { href: '/console/demo', label: 'Demo clinic' },
          { href: '/console/people', label: 'People' },
          { href: '/console/health', label: 'Health' },
          { href: '/console/activity', label: 'Activity' },
        ]} />
        <div className="sidebar-foot">
          <div className="who">{op.fullName}</div>
          <form action={consoleSignOutAction}><button className="linkish" type="submit">Sign out</button></form>
        </div>
      </aside>
      <div className="content"><main id="main">{children}</main></div>
    </div>
  );
}
