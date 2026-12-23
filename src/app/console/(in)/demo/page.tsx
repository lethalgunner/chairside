import { requireOperator } from '@/console/session';
import { listClinics } from '@/console/clinics';
import { DEMO_CLINIC_NAME, DEMO_STAFF } from '@/console/demo-data';
import { listDemoLinks } from '@/console/demo-links';
import { dateTime, whenWord } from '@/console/format';
import { businessDate } from '@/domain/dates';
import { Card, PageHead, Tile } from '@/components/ui';
import { ActionForm, Field } from '../../ui';
import { demoLinkAction, openDemoAction, rebuildDemoAction, revokeDemoLinkAction } from '../../actions';

// Building three months of data takes several seconds.
export const maxDuration = 60;

const WHO = DEMO_STAFF.map((s) => ({ value: s.key, label: `${s.fullName}: ${s.blurb}` }));
const DAYS = [{ value: '1', label: '1 day' }, { value: '7', label: '7 days' }, { value: '30', label: '30 days' }];

export default async function DemoPage() {
  await requireOperator();
  const [clinics, links] = await Promise.all([listClinics(), listDemoLinks()]);
  const demo = clinics.find((c) => c.isDemo);
  const fresh = demo?.demoBuiltAt && businessDate(demo.demoBuiltAt) === businessDate();
  if (!demo) {
    return (
      <>
        <PageHead title="Demo clinic" sub="A made-up clinic with three months of patients, bills and payments, for showing to people." />
        <Card title={DEMO_CLINIC_NAME}><p style={{ marginTop: 0 }}>It isn’t built yet. Everything in it is invented, and its phone numbers can’t reach anyone.</p><ActionForm action={rebuildDemoAction} submit="Build the demo clinic" busy="Building, about 10 seconds…" /></Card>
      </>
    );
  }
  return (
    <>
      <PageHead title="Demo clinic" sub={`${DEMO_CLINIC_NAME}. Everything in it is invented, and its phone numbers can’t reach anyone.`} />
      {fresh ? null : <div className="callout warn"><strong>The data ends {whenWord(demo.demoBuiltAt).toLowerCase()}.</strong> Refresh it before you show it, so “Today” has patients in it.</div>}
      <div className="tiles">
        <Tile k={String(demo.patients)} l="Patients" />
        <Tile k={String(demo.bills)} l="Bills" />
        <Tile k={String(demo.branches)} l="Branches" foot="Baner and Kothrud" />
        <Tile k={whenWord(demo.demoBuiltAt)} l="Data refreshed" tone={fresh ? 'good' : 'alert'} />
      </div>
      <div className="c-two">
        <Card title="Show it on this computer">
          <ActionForm action={openDemoAction} submit="Open the demo" busy="Opening…"><Field name="who" label="Open as" options={WHO} defaultValue="ananya" /></ActionForm>
          <p className="hint">This browser can hold one clinic at a time, so it signs you out of any real clinic you have open here.</p>
        </Card>
        <Card title="Send it to someone">
          <ActionForm action={demoLinkAction} submit="Make a demo link" busy="Making…">
            <Field name="label" label="Who is it for?" placeholder="Dr. Anshul, or a clinic’s name" maxLength={80} autoComplete="off" />
            <Field name="who" label="They see it as" options={WHO} defaultValue="ananya" />
            <Field name="days" label="Works for" options={DAYS} defaultValue="7" />
          </ActionForm>
          <p className="hint">Everyone shares the same demo clinic, so they may see each other’s changes. Refreshing clears them.</p>
        </Card>
      </div>
      {links.length ? (
        <Card title="Links that work now" flush>
          <div className="tablewrap"><table className="stack-table"><thead><tr><th scope="col">For</th><th scope="col">Opens as</th><th scope="col">Until</th><th scope="col">Opened</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>{links.map((l) => <tr key={l.id}><td className="strong" data-label="For">{l.label}</td><td data-label="Opens as">{l.opensAs}</td><td data-label="Until">{dateTime(l.expiresAt)}</td><td data-label="Opened">{l.useCount === 0 ? 'Not yet' : `${l.useCount}×, last ${l.lastUsedAt ? dateTime(l.lastUsedAt) : ''}`}</td><td><ActionForm action={revokeDemoLinkAction} submit="Switch off" tone="danger-btn"><input type="hidden" name="id" value={l.id} /></ActionForm></td></tr>)}</tbody></table></div>
        </Card>
      ) : null}
      <Card title="Refresh the data"><p style={{ marginTop: 0 }}>Clears everything anyone did in the demo and builds it again, ending today. Links keep working; people inside it right now are signed out.</p><ActionForm action={rebuildDemoAction} submit="Refresh demo data" busy="Refreshing, about 10 seconds…" tone="secondary-btn" confirm="Refresh the demo clinic? Changes people made in it are cleared. Real clinics aren’t touched." /></Card>
    </>
  );
}
