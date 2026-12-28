import Link from 'next/link';
import { requireContext } from '@/lib/auth';
import { ACTIVITY_GROUPS, type ActivityGroup } from '@/domain/activity';
import { formatINR, type Paise } from '@/domain/money';
import { activityPeople, listActivity } from '@/services/activity';
import { settingsAccess } from '@/services/settings';
import { Card, Empty, PageHead } from '@/components/ui';

const when = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true });

/** Who did what, newest first. */
export default async function ActivityPage({ searchParams }: { searchParams: Promise<{ show?: string; person?: string; before?: string }> }) {
  const ctx = await requireContext();
  if (!settingsAccess(ctx).activity) {
    return (
      <>
        <PageHead eyebrow="Settings" title="Activity" />
        <Empty>Only the owner can see everyone’s activity.</Empty>
      </>
    );
  }
  const q = await searchParams;
  const group: ActivityGroup = q.show && q.show in ACTIVITY_GROUPS ? (q.show as ActivityGroup) : 'all';
  const before = q.before && !Number.isNaN(Date.parse(q.before)) ? new Date(q.before) : undefined;
  const [{ rows, more }, people] = await Promise.all([listActivity(ctx, { group, person: q.person, before }), activityPeople(ctx)]);
  const href = (o: Record<string, string | undefined>) => {
    const s = new URLSearchParams(Object.entries({ show: group === 'all' ? undefined : group, person: q.person || undefined, ...o }).filter((e): e is [string, string] => !!e[1]));
    return `/settings/activity${s.size ? `?${s}` : ''}`;
  };
  return (
    <>
      <PageHead eyebrow="Settings" title="Activity" sub="Everything that changes something is recorded here with the person’s name. Nobody can edit or delete it from Chairside." />
      <form className="filter-row" action="/settings/activity">
        <label htmlFor="act-show">Show</label>
        <select id="act-show" name="show" defaultValue={group}>{Object.entries(ACTIVITY_GROUPS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        <label htmlFor="act-person">By</label>
        <select id="act-person" name="person" defaultValue={q.person ?? ''}><option value="">Anyone</option>{people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        <button type="submit" className="secondary-btn">Show</button>
      </form>
      <Card title={before ? 'Earlier' : 'Latest'} flush>
        {rows.length === 0 ? <Empty>Nothing here yet.</Empty> : (
          <div className="tablewrap">
            <table className="stack-table">
              <thead><tr><th scope="col">When</th><th scope="col">Who</th><th scope="col">What</th><th scope="col">Branch</th><th scope="col" className="num">Amount</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td data-label="When">{when.format(r.at)}</td>
                    <td data-label="Who">{r.who}</td>
                    <td data-label="What">{r.what}{r.number ? <> · {r.href ? <Link className="link mono" href={r.href}>{r.number}</Link> : <span className="mono">{r.number}</span>}</> : r.href ? <> · <Link className="link" href={r.href}>Open</Link></> : null}</td>
                    <td data-label="Branch">{r.branch ?? '—'}</td>
                    <td data-label="Amount" className="num">{r.amountPaise !== null ? formatINR(r.amountPaise as Paise) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <p className="pager">
        {before ? <Link className="secondary-btn" href={href({})}>Back to latest</Link> : null}
        {more ? <Link className="secondary-btn" href={href({ before: rows[rows.length - 1]!.at.toISOString() })}>Older</Link> : null}
      </p>
    </>
  );
}
