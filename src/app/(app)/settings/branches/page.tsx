import Link from 'next/link';
import { requireContext } from '@/lib/auth';
import { STATES } from '@/domain/branch';
import { formatINR, toRupeeString } from '@/domain/money';
import { listBranchSettings } from '@/services/branches';
import { settingsAccess } from '@/services/settings';
import { Empty, PageHead } from '@/components/ui';
import BranchForm from './BranchForm';
import NewBranchForm from './NewBranchForm';

/**
 * Saved branches, as a list (UX audit 28 Dec, finding 1). Edit opens one of
 * them, in the address so a reload or a shared link lands on the same place;
 * saving comes back here.
 */
export default async function BranchesPage({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string }> }) {
  const ctx = await requireContext();
  if (!settingsAccess(ctx).branches) {
    return (
      <>
        <PageHead eyebrow="Settings" title="Branches" />
        <Empty>Only the owner can change branch details.</Empty>
      </>
    );
  }
  const [branches, { edit, saved }] = await Promise.all([listBranchSettings(ctx), searchParams]);
  const open = branches.find((b) => b.code === edit);
  if (open) {
    return (
      <>
        <PageHead eyebrow="Settings" title={open.name} sub="Bills already issued keep the GST status and GSTIN they were issued under." />
        <BranchForm
          key={open.id}
          states={[...STATES]}
          branch={{
            id: open.id,
            code: open.code,
            name: open.name,
            addressLine: open.addressLine ?? '',
            city: open.city ?? '',
            state: open.state ?? '',
            phone: open.phone ?? '',
            gstRegistered: open.gstRegistered,
            gstin: open.gstin ?? '',
            dayCloseTolerance: toRupeeString(open.dayCloseTolerancePaise),
            defaultFloat: toRupeeString(open.defaultFloatPaise),
            upiId: open.upiId ?? '',
            upiPayee: open.upiPayee ?? '',
          }}
        />
      </>
    );
  }
  const done = branches.find((b) => b.code === saved);
  return (
    <>
      <PageHead eyebrow="Settings" title="Branches" sub={branches.length === 1 ? '1 branch' : `${branches.length} branches`} />
      {done ? <div className="callout good" role="status">{done.name} saved.</div> : null}
      <NewBranchForm states={[...STATES]} />
      <ul className="plain saved-list" aria-label="Branches">
        {branches.map((b) => (
          <li key={b.id} className="card saved-item">
            <div>
              <h2>{b.name} <span className="pill">{b.code}</span></h2>
              <dl className="facts">
                <div><dt>Address</dt><dd>{[b.addressLine, b.city, b.state].filter(Boolean).join(', ') || <span className="missing">Not added</span>}</dd></div>
                <div><dt>Phone</dt><dd>{b.phone || <span className="missing">Not added</span>}</dd></div>
                <div><dt>GST</dt><dd>{b.gstRegistered ? <>Registered · <span className="mono">{b.gstin}</span></> : 'Not registered'}</dd></div>
                <div><dt>UPI for scan-to-pay</dt><dd>{b.upiId ? <span className="mono">{b.upiId}</span> : <span className="missing">Not added, so bills have no QR</span>}</dd></div>
                <div><dt>Day close</dt><dd>Opens with {formatINR(b.defaultFloatPaise)} · asks why when cash is off by more than {formatINR(b.dayCloseTolerancePaise)}</dd></div>
              </dl>
            </div>
            <Link className="secondary-btn" href={`/settings/branches?edit=${b.code}`} aria-label={`Edit ${b.name}`}>Edit</Link>
          </li>
        ))}
      </ul>
    </>
  );
}
