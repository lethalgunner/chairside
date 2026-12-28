'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useActionForm } from '@/lib/nav/use-action-form';
import { signOutAction, switchBranchAction } from '@/app/actions/auth';

interface Props {
  userName: string;
  clinicName: string;
  /** As shown to people, e.g. CS-482-716. */
  workspaceId: string;
  branches: { id: string; name: string; gstRegistered: boolean }[];
  activeBranchId: string;
  can: { patients: boolean; bill: boolean; dayClose: boolean; reports: boolean; scorecard?: boolean; gst: boolean; settings: boolean; stock: boolean; messages?: boolean };
}

export default function Sidebar({ userName, clinicName, workspaceId, branches, activeBranchId, can }: Props) {
  const path = usePathname();
  // On a phone the menu is behind one button (UX audit, finding 15), and closes when you arrive somewhere.
  const [menu, setMenu] = useState(false);
  useEffect(() => setMenu(false), [path]);
  const { busy: pending, send, navigate } = useActionForm('branch.switch');
  const link = (href: string, label: string) => {
    const active = href === '/' ? path === '/' : path.startsWith(href);
    return (
      <Link href={href} className={active ? 'active' : undefined} aria-current={active ? 'page' : undefined}>
        {label}
      </Link>
    );
  };

  return (
    <aside className={menu ? 'sidebar open' : 'sidebar'}>
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">
          C
        </span>
        <span className="brand-name">{clinicName}</span>
      </div>
      <button type="button" className="menu-btn" aria-expanded={menu} aria-controls="main-menu" onClick={() => setMenu((x) => !x)}>{menu ? 'Close' : 'Menu'}</button>

      <div className="branch-switch">
        <label className="lbl" htmlFor="branch-select">
          Branch
        </label>
        {branches.length > 1 ? (
          <select
            id="branch-select"
            value={activeBranchId}
            disabled={pending}
            onChange={(e) => {
              const v = e.target.value;
              void (async () => {
                if ((await send(() => switchBranchAction(v))) === null) return;
                await navigate();
              })();
            }}
          >
            <option value="all">All branches (view only)</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        ) : (
          <div className="val">{branches[0]?.name}</div>
        )}
      </div>

      <nav className="main" id="main-menu" aria-label="Main">
        {can.patients && activeBranchId !== 'all' ? (
          <Link href="/patients/new" className="newpt">
            <span aria-hidden="true">+</span> New patient
          </Link>
        ) : null}
        <div className="sec">Today</div>
        {link('/', 'Dashboard')}
        {can.patients ? link('/appointments', 'Appointments') : null}
        {can.patients ? link('/queue', 'Waiting room') : null}
        {can.messages ? link('/messages', 'Messages') : null}
        {can.dayClose ? link('/day-close', 'Day close') : null}
        {can.bill ? link('/unbilled', 'Unbilled') : null}
        {can.patients || can.bill ? <div className="sec">Practice</div> : null}
        {can.patients ? link('/patients', 'Patients') : null}
        {can.patients ? link('/invoices', 'Bills') : null}
        {can.patients || can.reports ? link('/receivables', 'Receivables') : null}
        {can.patients ? link('/recalls', 'Recalls') : null}
        {can.stock ? link('/stock', 'Stock') : null}
        {can.gst ? <div className="sec">Books</div> : null}
        {can.gst ? link('/gst', 'GST working papers') : null}
        {(can.scorecard ?? can.reports) ? link('/scorecard', 'Pilot scorecard') : null}
        {can.settings ? <div className="sec">Clinic</div> : null}
        {can.settings ? link('/settings', 'Settings') : null}
      </nav>

      <div className="sidebar-foot">
        <Link href="/account" className="who" title="My account">{userName}</Link>
        <Link href="/help" className="linkish small help-link">Help and what’s new</Link>
        <form action={signOutAction}>
          <button type="submit" className="linkish">
            Sign out
          </button>
        </form>
        <div className="ws">Chairside · <span className="sr-only">Workspace ID </span>{workspaceId}</div>
      </div>
    </aside>
  );
}
