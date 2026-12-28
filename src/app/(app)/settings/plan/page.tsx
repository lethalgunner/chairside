import Link from 'next/link';
import { requireContext } from '@/lib/auth';
import { SITE } from '@/content/site';
import { TRIAL_DAYS } from '@/domain/access';
import { businessDate, displayDate } from '@/domain/dates';
import { formatINR, type Paise } from '@/domain/money';
import { showWorkspaceId } from '@/domain/workspace';
import { getPlan } from '@/services/plan';
import { settingsAccess } from '@/services/settings';
import { Card, Empty, PageHead } from '@/components/ui';
import CopyText from '@/components/CopyText';

const NAME = { pilot: 'Pilot', trial: 'Free trial', books: 'Chairside', demo: 'Demo' } as const;

/** What the clinic has, what it costs, until when, and who to call. */
export default async function PlanPage() {
  const ctx = await requireContext();
  if (!settingsAccess(ctx).plan) {
    return (
      <>
        <PageHead eyebrow="Settings" title="Plan" />
        <Empty>Only the owner can see the plan.</Empty>
      </>
    );
  }
  const p = await getPlan(ctx);
  const id = showWorkspaceId(p.workspaceCode);
  const perYear = formatINR((SITE.pricePerBranchYear * 100) as Paise, { paise: false });
  const total = formatINR((SITE.pricePerBranchYear * 100 * p.branches) as Paise, { paise: false });
  const mail = `mailto:${SITE.contactEmail}?subject=${encodeURIComponent(`${p.clinicName} (${id})`)}`;
  const until =
    p.access.mode === 'view_only'
      ? p.access.why === 'paused' ? 'Paused. You can look and export, but not change anything.' : `Ended on ${displayDate(p.trialEndsOn!)}. You can look and export, but not change anything.`
      : p.plan === 'trial' && p.trialEndsOn ? `Until the end of ${displayDate(p.trialEndsOn)}` : p.plan === 'books' && p.renewsOn ? `Until ${displayDate(p.renewsOn)}` : 'No end date';
  return (
    <>
      <PageHead eyebrow="Settings" title="Plan" />
      <Card title={`${NAME[p.plan]} plan`} action={<span className={`pill ${p.access.mode === 'full' ? 'paid' : 'credit'}`}>{p.access.mode === 'full' ? 'Active' : 'View only'}</span>}>
        <dl className="facts wide">
          <div><dt>Price</dt><dd>{p.plan === 'books' ? `${perYear} a branch a year, plus GST where it applies. ${p.branches} ${p.branches === 1 ? 'branch' : 'branches'}: ${total} a year` : 'Free'}</dd></div>
          <div><dt>Runs</dt><dd>{until}</dd></div>
          <div><dt>Includes</dt><dd>Everything in Chairside, with as many doctors, staff and patients as you like</dd></div>
          <div><dt>You’re using</dt><dd>{p.branches} {p.branches === 1 ? 'branch' : 'branches'}, {p.people} {p.people === 1 ? 'person' : 'people'} who can sign in</dd></div>
          <div><dt>Started</dt><dd>{displayDate(businessDate(p.since))}</dd></div>
        </dl>
        {p.plan === 'trial' ? <p className="muted small">After {TRIAL_DAYS} days it’s {perYear} a branch a year. If you stop, nothing is deleted: you can still see and export everything.</p> : null}
        {p.plan === 'pilot' ? <p className="muted small">You’re one of our first clinics, so there’s nothing to pay. Other clinics pay {perYear} a branch a year.</p> : null}
      </Card>
      <Card title="Contact Chairside">
        <p className="ws-id"><span className="muted small">Your workspace ID</span> <CopyText value={id} label="workspace ID" /></p>
        <p>Write to <a className="link" href={mail}>{SITE.contactEmail}</a> and include this ID, so we know which clinic it is. Never send a password or a patient’s details.</p>
        <p className="small"><Link className="link" href="/help">Help centre</Link> · <Link className="link" href="/terms">Terms</Link> · <Link className="link" href="/privacy">Privacy</Link> · <Link className="link" href="/settings/export">Export my data</Link></p>
      </Card>
    </>
  );
}
