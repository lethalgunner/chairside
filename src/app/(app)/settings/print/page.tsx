import Link from 'next/link';
import { requireContext } from '@/lib/auth';
import { getPrintHeader, listBranches } from '@/services/branches';
import { canDo } from '@/services/context';
import { Empty, PageHead } from '@/components/ui';
import PrintHead from '@/components/PrintHead';
import PrintHeaderForm from './PrintHeaderForm';

/** Settings → Bill header (Sprint 5, LET-174). Owner only, one per branch: shown as it prints, edited one at a time. */
export default async function PrintSettingsPage({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string }> }) {
  const ctx = await requireContext();
  const branches = (await listBranches(ctx)).filter((b) => canDo(ctx, 'branch.manage', b.id));
  if (branches.length === 0) {
    return (
      <>
        <PageHead eyebrow="Settings" title="Bill header" />
        <Empty>Only the owner can change what prints on bills.</Empty>
      </>
    );
  }
  const { edit, saved } = await searchParams;
  const sub = 'What prints at the top and bottom of bills, estimates and prescriptions.';
  const open = branches.find((b) => b.code === edit);
  if (open) {
    const h = await getPrintHeader(ctx, open.id);
    return (
      <>
        <PageHead eyebrow="Settings" title={`Bill header, ${open.name}`} sub="Leave a box empty to use the branch’s own details, shown in grey." />
        <PrintHeaderForm key={h.branchId} branchId={h.branchId} branchCode={open.code} branchName={open.name} initial={h.settings} preview={{ name: h.name, addressLines: h.addressLines, phone: h.phone, email: h.email, gstin: h.gstin, footer: h.footer, logo: h.logo }} />
      </>
    );
  }
  const headers = await Promise.all(branches.map((b) => getPrintHeader(ctx, b.id)));
  const done = branches.find((b) => b.code === saved);
  return (
    <>
      <PageHead eyebrow="Settings" title="Bill header" sub={sub} />
      {done ? <div className="callout good" role="status">Saved. New printouts from {done.name} use it.</div> : null}
      <ul className="plain saved-list" aria-label="Bill headers">
        {headers.map((h, i) => {
          const b = branches[i]!;
          return (
            <li key={h.branchId} className="card saved-item">
              <div>
                <h2>{b.name} <span className="pill">{b.code}</span></h2>
                <div className="print-preview">
                  <PrintHead {...h} />
                  {h.footer ? <div className="print-foot">{h.footer}</div> : null}
                </div>
                {h.addressLines.length === 0 ? <p className="missing small">No address prints yet.</p> : null}
              </div>
              <Link className="secondary-btn" href={`/settings/print?edit=${b.code}`} aria-label={`Edit ${b.name} bill header`}>Edit</Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
