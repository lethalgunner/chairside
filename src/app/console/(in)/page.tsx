import Link from 'next/link';
import { showWorkspaceId } from '@/domain/workspace';
import { requireOperator } from '@/console/session';
import { listClinics } from '@/console/clinics';
import { getHealth } from '@/console/health';
import { dayWord, whenWord } from '@/console/format';
import { PLAN_LABEL } from '@/domain/access';
import { Card, Empty, PageHead, Tile } from '@/components/ui';

export default async function ClinicsPage() {
  await requireOperator();
  const [all, health] = await Promise.all([listClinics(), getHealth()]);
  const clinics = all.filter((c) => !c.isDemo);
  const running = clinics.filter((c) => c.stage.key === 'running').length;
  const attention = clinics.filter((c) => c.stage.tone === 'warn').length;
  const worries = health.filter((h) => h.state === 'attention');
  return (
    <>
      <PageHead title="Clinics" sub="Every clinic on Chairside, and what each one needs next." right={<Link className="primary-link" href="/console/new">New clinic</Link>} />
      <div className="tiles">
        <Tile k={String(running)} l="Running" foot="Closed a day in the last week" tone={running ? 'good' : undefined} />
        <Tile k={String(attention)} l="Need a hand" foot="See Next step below" tone={attention ? 'alert' : undefined} />
        <Tile k={String(clinics.reduce((a, c) => a + c.billsLast7, 0))} l="Bills in 7 days" foot="All clinics, demo left out" />
        <Tile k={worries.length ? String(worries.length) : 'All good'} l="Health" foot={worries.length ? 'to look at' : 'Nothing to do'} tone={worries.length ? 'alert' : 'good'} />
      </div>
      {worries.length ? (
        <div className="callout warn"><strong>{worries.map((w) => w.label).join(' · ')}.</strong> <Link className="link" href="/console/health">See Health</Link></div>
      ) : null}
      <Card title="Clinics" note={`${clinics.length} in all`} flush>
        {clinics.length === 0 ? <Empty action={{ href: '/console/new', label: 'New clinic' }}>No clinics yet.</Empty> : (
          <div className="tablewrap">
            <table className="stack-table">
              <thead><tr><th scope="col">Clinic</th><th scope="col">Stage</th><th scope="col">Plan</th><th scope="col">Last day closed</th><th scope="col">Last sign-in</th><th scope="col" className="num">Bills, 7 days</th><th scope="col">Next step</th></tr></thead>
              <tbody>
                {clinics.map((c) => (
                  <tr key={c.id}>
                    <td className="strong" data-label="Clinic"><Link className="link" href={`/console/clinics/${c.id}`}>{c.name}</Link><div className="muted small mono">{showWorkspaceId(c.workspaceCode)}</div></td>
                    <td data-label="Stage"><span className={`c-dot ${c.stage.tone}`} aria-hidden="true" />{c.stage.label}</td>
                    <td data-label="Plan">{PLAN_LABEL[c.plan]}{c.access.mode === 'full' && c.access.trialDaysLeft ? <span className="muted small"> · {c.access.trialDaysLeft} {c.access.trialDaysLeft === 1 ? 'day' : 'days'} left</span> : null}</td>
                    <td data-label="Last day closed">{dayWord(c.lastClosedOn)}</td>
                    <td data-label="Last sign-in">{whenWord(c.lastSignInAt)}</td>
                    <td className="num" data-label="Bills, 7 days">{c.billsLast7}</td>
                    <td data-label="Next step">{c.stage.next ?? <span className="muted">Nothing</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
