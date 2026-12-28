import Link from 'next/link';
import { showWorkspaceId } from '@/domain/workspace';
import { notFound, redirect } from 'next/navigation';
import { requireOperator } from '@/console/session';
import { getClinic } from '@/console/clinics';
import { dateTime, dayWord, whenWord } from '@/console/format';
import { PLAN_LABEL, trialEnd } from '@/domain/access';
import { addDays, businessDate, displayDate } from '@/domain/dates';
import { formatIndianMobile } from '@/domain/phone';
import { Card, PageHead, Tile } from '@/components/ui';
import { ActionForm, Field } from '../../../ui';
import { addOwnerAction, deleteUnclaimedAction, pauseAction, personActiveAction, planAction, renewClaimAction, signInLinkAction, trialAction } from '../../../actions';
import { ACTION_WORDS } from '../../activity/words';

export default async function ClinicPage({ params }: { params: Promise<{ id: string }> }) {
  await requireOperator();
  const c = await getClinic((await params).id);
  if (!c) notFound();
  if (c.isDemo) redirect('/console/demo');
  const today = businessDate();
  const unclaimed = c.stage.key === 'unclaimed';
  const id = <input type="hidden" name="clinicId" value={c.id} />;
  const suggested = c.trialEndsOn && c.trialEndsOn >= today ? addDays(c.trialEndsOn, 7) : trialEnd(today);
  return (
    <>
      <PageHead title={c.name} sub={`${showWorkspaceId(c.workspaceCode)} · ${c.branchRows.map((b) => `${b.name} (${b.code})`).join(' · ')}`} right={<Link className="secondary-btn" href="/console">All clinics</Link>} />
      <div className="tiles">
        <Tile k={c.stage.label} l="Stage" foot={c.stage.next ?? 'Nothing to do'} tone={c.stage.tone === 'good' ? 'good' : c.stage.tone === 'warn' ? 'alert' : undefined} />
        <Tile k={dayWord(c.lastClosedOn)} l="Last day closed" foot={`${c.closedLast7} closed in 7 days`} />
        <Tile k={String(c.bills)} l="Bills" foot={`Last one: ${dayWord(c.lastBillOn).toLowerCase()}`} />
        <Tile k={String(c.patients)} l="Patients" foot="Only the count is shown here" />
        <Tile k={whenWord(c.lastSignInAt)} l="Last sign-in" foot={`${c.staff} can sign in`} />
      </div>
      <div className="c-two">
        {unclaimed ? (
          <Card title="Hand it over">
            <div className="c-forms">
              <div>
                <p style={{ marginTop: 0 }}>Waiting for <strong>{c.contactName}</strong>, {formatIndianMobile(c.contactPhone ?? '')}. {c.linkExpiresAt && c.linkExpiresAt > new Date() ? `The link works until ${displayDate(businessDate(c.linkExpiresAt))}.` : 'The link has run out.'}</p>
                <ActionForm action={renewClaimAction} submit="Make a new link" busy="Making…">{id}<input type="hidden" name="clinicName" value={c.name} /><input type="hidden" name="ownerName" value={c.contactName ?? ''} /><input type="hidden" name="ownerPhone" value={c.contactPhone ?? ''} /></ActionForm>
                <p className="hint">The old link stops working.</p>
              </div>
              <ActionForm action={deleteUnclaimedAction} submit="Delete this clinic" tone="danger-btn" confirm={`Delete ${c.name}? Nobody has used it yet. This can’t be undone.`}>{id}</ActionForm>
            </div>
          </Card>
        ) : (
          <Card title="Plan" note={PLAN_LABEL[c.plan]}>
            <div className="c-forms">
              <div>
                <p style={{ marginTop: 0 }}>{c.access.mode === 'view_only' ? (c.access.why === 'paused' ? 'Paused: everyone there can look, but not change anything.' : `The trial ended on ${displayDate(c.trialEndsOn!)}. Everyone there can look, but not change anything.`) : c.trialEndsOn && c.plan === 'trial' ? `On trial until the end of ${displayDate(c.trialEndsOn)}. After that it becomes view-only; nothing is deleted.` : c.plan === 'books' && c.renewsOn ? `Paying until ${displayDate(c.renewsOn)}. Nothing happens by itself that day: ask for the next year, then set a new date.` : 'No end date.'}</p>
                <ActionForm action={trialAction} submit="Set trial end" tone="secondary-btn" className="c-row">{id}<Field name="endsOn" label="Trial runs to the end of" type="date" defaultValue={suggested} min={today} /></ActionForm>
              </div>
              <div className="page-actions">
                <ActionForm action={planAction} submit={c.plan === 'books' ? 'Set renewal date' : 'Mark as paying'} tone="secondary-btn" className="c-row" confirm={c.plan === 'books' ? undefined : `Mark ${c.name} as a paying clinic? The trial end date goes away.`}>{id}<input type="hidden" name="plan" value="books" /><Field name="renewsOn" label="Paid until" type="date" defaultValue={c.renewsOn ?? addDays(today, 365)} min={addDays(today, 1)} /></ActionForm>
                {c.plan !== 'pilot' ? <ActionForm action={planAction} submit="Make it a free pilot" tone="secondary-btn" confirm={`Make ${c.name} a free pilot with no end date?`}>{id}<input type="hidden" name="plan" value="pilot" /></ActionForm> : null}
              </div>
              {c.pausedAt ? <ActionForm action={pauseAction} submit="Resume this clinic">{id}<input type="hidden" name="pause" value="0" /></ActionForm> : <ActionForm action={pauseAction} submit="Pause this clinic" tone="danger-btn" confirm={`Pause ${c.name}? Within a minute nobody there can bill, take payments or book. They can still see and export everything.`}>{id}<input type="hidden" name="pause" value="1" /></ActionForm>}
            </div>
          </Card>
        )}
        <Card title="Set-up">
          <dl className="kv">
            <dt>Bills</dt><dd>{c.realBillsFrom ? `Real since ${displayDate(businessDate(c.realBillsFrom))}` : 'Test bills. The owner switches in Settings → Real bills'}</dd>
            <dt>Prices</dt><dd>{c.prices.priced} of {c.prices.all} treatments have a price</dd>
            <dt>Branches</dt><dd>{c.branchRows.map((b) => `${b.name}${b.city && b.city !== b.name ? `, ${b.city}` : ''}${b.gstRegistered ? ', GST registered' : ''}`).join('; ')}</dd>
            {c.contactName ? <><dt>Prepared for</dt><dd>{c.contactName}, {formatIndianMobile(c.contactPhone ?? '')}</dd></> : null}
            <dt>Added</dt><dd>{displayDate(businessDate(c.createdAt))}</dd>
          </dl>
        </Card>
      </div>
      {unclaimed ? null : (
        <Card title="People" note="Staff only. Passwords are never shown or set here." flush>
          <div className="tablewrap">
            <table className="stack-table">
              <thead><tr><th scope="col">Name</th><th scope="col">Access</th><th scope="col">Login</th><th scope="col">Last sign-in</th><th scope="col"><span className="sr-only">Help</span></th></tr></thead>
              <tbody>
                {c.people.map((p) => (
                  <tr key={p.id}>
                    <td className="strong" data-label="Name">{p.fullName}<div className="muted small">{p.email ?? 'No email'}</div></td>
                    <td data-label="Access">{p.roles.join('; ') || 'None'}</td>
                    <td data-label="Login">{!p.email ? <span className="muted">None</span> : !p.active ? <span className="pill due">Off</span> : p.canSignIn ? <span className="pill paid">Works</span> : <span className="pill credit">{p.linkExpiresAt ? 'Link sent' : 'No password yet'}</span>}</td>
                    <td data-label="Last sign-in">{whenWord(p.lastSignInAt)}</td>
                    <td>{p.email ? (
                      <div className="page-actions">
                        {p.active ? <ActionForm action={signInLinkAction} submit="Make sign-in link" busy="Making…" tone="secondary-btn" confirm={p.canSignIn ? `${p.fullName} can already sign in. Make a link to choose a new password? The old one works until they use it.` : undefined}><input type="hidden" name="userId" value={p.id} /></ActionForm> : null}
                        <ActionForm action={personActiveAction} submit={p.active ? 'Turn login off' : 'Turn login on'} tone={p.active ? 'danger-btn' : 'secondary-btn'} confirm={p.active ? `Turn off ${p.fullName}’s login? They’re signed out everywhere at once.` : undefined}><input type="hidden" name="userId" value={p.id} /><input type="hidden" name="on" value={p.active ? '0' : '1'} /></ActionForm>
                      </div>
                    ) : null}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="body">
            <h3>Add an owner</h3>
            <p className="muted small" style={{ marginTop: 0 }}>For when a clinic has no owner who can sign in. Everyone else is invited by the clinic in Settings → Team.</p>
            <ActionForm action={addOwnerAction} submit="Add owner" tone="secondary-btn" className="c-row">{id}<Field name="fullName" label="Name" autoComplete="off" /><Field name="email" label="Email" type="email" autoComplete="off" /></ActionForm>
          </div>
        </Card>
      )}
      <Card title="What you’ve done here" flush>
        {c.log.length === 0 ? <div className="body muted">Nothing yet.</div> : (
          <table><tbody>{c.log.map((l) => <tr key={l.id}><td style={{ width: 150 }}>{dateTime(l.at)}</td><td>{ACTION_WORDS[l.action] ?? l.action}{l.detail ? <span className="muted"> · {l.detail}</span> : null}</td></tr>)}</tbody></table>
        )}
      </Card>
    </>
  );
}
