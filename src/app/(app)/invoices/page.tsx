import Link from 'next/link';
import { requireContext } from '@/lib/auth';
import { businessDate, displayDate, resolveViewDate, shortDay } from '@/domain/dates';
import { formatINR, type Paise } from '@/domain/money';
import { scopeBranchIds } from '@/services/context';
import { getDb } from '@/db/client';
import { makesTestBills } from '@/services/bill-series';
import { countInvoices, listInvoices } from '@/services/invoices';
import { dayTotals } from '@/services/reports';
import { Card, Empty, MODE_LABEL, PageHead, StatusPill } from '@/components/ui';
import DayNav from '@/components/DayNav';

/**
 * Bills, newest first. "Today" (or any `?date=`, Q19/T27) narrows the list to
 * one business day and adds that day's subtotal, so the desk can match it
 * against the old system line by line. "All" is the full list.
 */
const PAGE = 50;
const dayLabelFor = (d: { isToday: boolean; date: string }) => (d.isToday ? 'today' : `on ${shortDay(d.date)}`);

export default async function InvoicesPage({ searchParams }: { searchParams: Promise<{ date?: string | string[]; q?: string | string[]; show?: string | string[]; page?: string | string[] }> }) {
  const ctx = await requireContext();
  const today = businessDate();
  const sp = await searchParams;
  const raw = sp.date;
  const q = typeof sp.q === 'string' ? sp.q.trim().slice(0, 60) : '';
  const unpaid = sp.show === 'unpaid';
  const page = Math.max(1, Math.min(10_000, Number(typeof sp.page === 'string' ? sp.page : 1) || 1));
  const day = raw === undefined ? null : resolveViewDate(raw, today);
  const branchIds = scopeBranchIds(ctx);
  const [rows, totals, all, test] = await Promise.all([
    day ? listInvoices(ctx, { branchIds, limit: 1000, issuedOn: day.date }) : listInvoices(ctx, { branchIds, limit: PAGE, offset: (page - 1) * PAGE, openOnly: unpaid, q }),
    day ? dayTotals(ctx, branchIds, day.date) : Promise.resolve(null),
    day ? Promise.resolve(null) : countInvoices(ctx, { branchIds, openOnly: unpaid, q }),
    makesTestBills(getDb(), ctx.orgId),
  ]);
  const pages = all ? Math.ceil(all.n / PAGE) : 1;
  const href = (o: { page?: number }) => {
    const s = new URLSearchParams({ ...(unpaid ? { show: 'unpaid' } : {}), ...(q ? { q } : {}), ...(o.page && o.page > 1 ? { page: String(o.page) } : {}) });
    return `/invoices${s.size ? `?${s}` : ''}`;
  };
  const n = (x: number) => x.toLocaleString('en-IN');
  const from = (page - 1) * PAGE + 1;
  const title = all ? `${n(all.n)} ${unpaid ? 'unpaid ' : ''}bill${all.n === 1 ? '' : 's'}${q ? ` matching “${q}”` : ''}${pages > 1 && rows.length ? ` · showing ${n(from)}–${n(from + rows.length - 1)}` : ''}` : `${rows.length} bill${rows.length === 1 ? '' : 's'} ${dayLabelFor(day!)}`;
  const multi = ctx.activeBranchId === 'all';
  const dayLabel = day ? (day.isToday ? 'today' : `on ${shortDay(day.date)}`) : '';
  const modes = totals ? Object.entries(totals.byMode).filter(([, v]) => v !== 0) : [];
  return (
    <>
      <PageHead title="Bills" sub={test ? 'Newest first. These are test bills, not for patients.' : 'Newest first.'} />
      <nav className="filter-tabs" aria-label="Which bills">
        <Link href={`/invoices?date=${today}`} className={day?.isToday ? 'on' : undefined} aria-current={day?.isToday ? 'page' : undefined}>
          Today
        </Link>
        <Link href="/invoices" className={day || unpaid ? undefined : 'on'} aria-current={day || unpaid ? undefined : 'page'}>
          All
        </Link>
        <Link href="/invoices?show=unpaid" className={!day && unpaid ? 'on' : undefined} aria-current={!day && unpaid ? 'page' : undefined}>
          Unpaid
        </Link>
      </nav>
      {day ? null : (
        <form className="search-row" role="search" action="/invoices">
          <label htmlFor="bill-q" className="sr-only">Search bills</label>
          <input id="bill-q" name="q" type="search" defaultValue={q} placeholder="Bill number, patient’s name or phone" autoComplete="off" />
          {unpaid ? <input type="hidden" name="show" value="unpaid" /> : null}
          <button className="primary" type="submit">Search</button>
        </form>
      )}
      {day ? <DayNav date={day.date} today={today} isToday={day.isToday} href={(d) => `/invoices?date=${d ?? today}`} /> : null}
      {day && totals ? (
        <p className="day-subtotal">
          <strong>{totals.billCount} bill{totals.billCount === 1 ? '' : 's'}</strong> · {formatINR(totals.billedPaise)} billed{' '}
          <span className="muted">(cancelled bills not counted)</span>
          <br />
          Collected {dayLabel}:{' '}
          {modes.length === 0 ? (
            'nothing yet'
          ) : (
            <>
              {modes.map(([m, v]) => `${MODE_LABEL[m] ?? m} ${formatINR(v as Paise)}`).join(' · ')} · <strong>Total {formatINR(totals.collectedPaise)}</strong>
            </>
          )}
        </p>
      ) : null}
      <Card title={title} note={all && unpaid && all.n ? `${formatINR(all.duePaise)} due` : undefined} flush>
        {rows.length === 0 ? (
          day ? (
            <Empty>No bills {dayLabel}.</Empty>
          ) : (
            q || unpaid ? <Empty action={{ href: '/invoices', label: 'Show all bills' }}>{q ? 'No bill matches that.' : 'Nothing is owed.'}</Empty> : <Empty action={{ href: '/patients', label: 'Find a patient to bill' }}>No bills yet.</Empty>
          )
        ) : (
          <div className="tablewrap">
            <table className="stack-table bill-rows">
              <thead>
                <tr>
                  <th scope="col">Bill</th>
                  <th scope="col">Date</th>
                  {multi ? <th scope="col">Branch</th> : null}
                  <th scope="col">Patient</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="num">Total</th>
                  <th scope="col" className="num">Paid</th>
                  <th scope="col" className="num">Due</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td data-label="Bill"><Link className="link mono" href={`/invoices/${r.id}`}>{r.number}</Link></td>
                    <td data-label="Date">{displayDate(r.issuedOn)}</td>
                    {multi ? <td data-label="Branch">{r.branchName}</td> : null}
                    <td data-label="Patient"><Link className="link" href={`/patients/${r.patientId}`}>{r.patientName}</Link></td>
                    <td data-label="Status"><StatusPill status={r.status} /></td>
                    <td data-label="Total" className="num">{formatINR(r.totalPaise)}</td>
                    <td data-label="Paid" className="num muted">{formatINR(r.paidPaise)}</td>
                    <td data-label="Due" className={`num${r.duePaise > 0 ? ' strong due-text' : ' muted'}`}>{r.duePaise > 0 ? formatINR(r.duePaise) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      {pages > 1 ? (
        <nav className="pager" aria-label="Pages of bills">
          {page > 1 ? <Link className="secondary-btn" href={href({ page: page - 1 })}>Newer</Link> : null}
          <span className="muted small">Page {n(page)} of {n(pages)}</span>
          {page < pages ? <Link className="secondary-btn" href={href({ page: page + 1 })}>Older</Link> : null}
        </nav>
      ) : null}
    </>
  );
}
