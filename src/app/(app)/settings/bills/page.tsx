import Link from 'next/link';
import { requireContext } from '@/lib/auth';
import { businessDate, displayDate, financialYearShort } from '@/domain/dates';
import { billsStatus } from '@/services/bill-series';
import { settingsAccess } from '@/services/settings';
import { Card, Empty, PageHead } from '@/components/ui';
import { BackToTest, SwitchToReal } from './RealBillsForm';

/** Test bills or real ones (ADR-024). */
export default async function RealBillsPage() {
  const ctx = await requireContext();
  if (!settingsAccess(ctx).realBills) {
    return (
      <>
        <PageHead eyebrow="Settings" title="Real bills" />
        <Empty>Only the owner can change this.</Empty>
      </>
    );
  }
  const s = await billsStatus(ctx);
  const first = s.branches[0];
  return (
    <>
      <PageHead eyebrow="Settings" title="Real bills" />
      <Card title={s.real ? 'Your bills are real' : 'Your bills are test bills'} action={<span className={`pill ${s.real ? 'paid' : 'credit'}`}>{s.real ? 'Real' : 'Test'}</span>}>
        {s.real ? (
          <>
            <p>Since {displayDate(businessDate(s.since!))}, new bills and payments are real: no “test” label, and their own numbers starting at 1. Bills from before still say they’re tests.</p>
            {s.canUndo ? <><p className="muted small">You haven’t made a real bill yet, so you can still go back.</p><BackToTest /></> : null}
          </>
        ) : s.alwaysTest ? <p>Bills in this clinic are always test bills.</p> : (
          <>
            <p>They print “TEST BILL · NOT A TAX INVOICE”, so nobody gives one to a patient by mistake while you’re trying Chairside out. Once you bill only in Chairside, switch to real bills here.</p>
            <ul className="tight">
              <li>New bills and payments lose the “test” label{first ? <> and start at number 1, like <span className="mono">{first.code}/{financialYearShort(businessDate())}/000001</span></> : null}.</li>
              <li>Bills you’ve already made stay as test bills. If a patient needs a real one, cancel the test bill and make it again.</li>
              <li>What patients owe, payments and reports carry on as they are.</li>
              <li>You can go back only until the first real bill or payment.</li>
            </ul>
            {s.hints.map((h) => <div className="callout" key={h.text}>{h.text} <Link className="link" href={h.href}>{h.link}</Link></div>)}
            {s.blockers.length ? s.blockers.map((b) => <div className="callout warn" key={b.text}>{b.text} {b.href ? <Link className="link" href={b.href}>{b.link}</Link> : null}</div>) : <SwitchToReal />}
          </>
        )}
      </Card>
    </>
  );
}
