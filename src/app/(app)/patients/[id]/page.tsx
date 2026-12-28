import { getClinicSettings } from '@/services/clinic';
import Link from 'next/link';
import { messagesStopped, remindersConfigured } from '@/services/messages';
import StopReminders from './StopReminders';
import { notFound } from 'next/navigation';
import { requireContext } from '@/lib/auth';
import { displayDate } from '@/domain/dates';
import { add, formatINR, ZERO, type Paise } from '@/domain/money';
import { remindedLabel } from '@/domain/whatsapp';
import { formatIndianMobile } from '@/domain/phone';
import { canAnywhere, canDo } from '@/services/context';
import { listInvoices } from '@/services/invoices';
import { getPatient } from '@/services/patients';
import { reminderTargets } from '@/services/reminders';
import { patientAccount, patientReceipts } from '@/services/reports';
import { openRecalls, MAX_RECALL_DAYS } from '@/services/recalls';
import { openVisitFor } from '@/services/visits';
import { upcomingForPatient } from '@/services/appointments';
import { listPlans, patientWork } from '@/services/plans';
import { listPrescriptions, patientAllergies, prescriberAt } from '@/services/rx';
import { PLAN_LABEL } from '@/domain/plans';
import { APPOINTMENT_LABEL } from '@/domain/appointments';
import { addDays, businessDate, shortDay } from '@/domain/dates';
import { defaultDueOn, dueInWords, RECALL_KINDS, RECALL_LABEL, VISIT_LABEL } from '@/domain/visits';
import { AddToQueue, CloseRecall, RecallForm } from './FrontDesk';
import RemindButton from '@/components/RemindButton';
import { Card, Empty, MODE_LABEL, PageHead, StatusPill } from '@/components/ui';

/** The ledger keeps the payment mode as a code; people read "UPI". */
const statementText = (s: string | null | undefined) => (s ?? '').split(' · ').map((x) => MODE_LABEL[x.replace(' ', '_')] ?? x).join(' · ');

const ENTRY_LABEL: Record<string, string> = {
  invoice: 'Bill',
  receipt: 'Payment',
  advance: 'Advance',
  advance_drawdown: 'Advance used',
  credit_note: 'Cancelled bill',
  refund: 'Refund',
  write_off: 'Written off',
  receipt_cancel: 'Cancelled payment',
};

export default async function PatientPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ new?: string; saved?: string }> }) {
  const ctx = await requireContext();
  const { id } = await params;
  const { new: isNew, saved } = await searchParams;
  const patient = await getPatient(ctx, id);
  if (!patient) notFound();
  const [account, bills, payments] = await Promise.all([patientAccount(ctx, id), listInvoices(ctx, { branchIds: ctx.branchIds, patientId: id, limit: 50 }), patientReceipts(ctx, id)]);
  const branch = ctx.activeBranchId === 'all' ? null : ctx.activeBranchId;
  const canBill = branch ? canDo(ctx, 'invoice.issue', branch) : false;
  const canPay = branch ? canDo(ctx, 'receipt.record', branch) : false;
  const bal = account.balancePaise;
  // Dues per branch, for "Remind on WhatsApp" (T32). Open bills only, so an old bill beyond the 50 listed still counts.
  const open = await listInvoices(ctx, { branchIds: ctx.branchIds, patientId: id, openOnly: true, limit: 500 });
  const dueByBranch = new Map<string, { name: string; due: Paise }>();
  for (const b of open) {
    const cur = dueByBranch.get(b.branchId);
    dueByBranch.set(b.branchId, { name: b.branchName, due: add(cur?.due ?? ZERO, b.duePaise) });
  }
  const today = businessDate();
  const [visit, nextVisits, appts, clinic] = await Promise.all([openVisitFor(ctx, id), openRecalls(ctx, { branchIds: ctx.branchIds, patientId: id, today }), upcomingForPatient(ctx, id), getClinicSettings(ctx)]);
  const canBook = branch ? canDo(ctx, 'appointment.manage', branch) : false;
  const canPlan = branch ? canDo(ctx, 'plan.manage', branch) : false;
  const [plans, work, rxs, allergies, prescriber] = await Promise.all([listPlans(ctx, { patientId: id }), patientWork(ctx, id), listPrescriptions(ctx, id), patientAllergies(ctx, id), branch ? prescriberAt(ctx, branch) : Promise.resolve(null)]);
  const canQueue = branch ? canDo(ctx, 'visit.manage', branch) : false;
  const canRecall = branch ? canDo(ctx, 'recall.manage', branch) : false;
  // Reminders (Sprint 8): only once the clinic has switched some on.
  const stopInfo = canAnywhere(ctx, 'patient.remind') && (await remindersConfigured(ctx)) ? { stopped: await messagesStopped(ctx, id) } : null;
  const reminders = [...(await reminderTargets(ctx, [...dueByBranch].map(([branchId, v]) => ({ patientId: id, branchId, amountPaise: v.due })))).values()];

  return (
    <>
      {isNew ? (
        <div className="callout good" role="status">
          Registered. {canBill ? 'Next: add what was done today.' : ''}
        </div>
      ) : null}
      {saved ? (
        <div className="callout good" role="status">
          Details saved.
        </div>
      ) : null}
      <PageHead
        eyebrow={patient.fileNumbers.join(' · ') || 'No file number yet'}
        title={patient.fullName}
        sub={[patient.age !== null ? `${patient.age} yrs` : null, patient.sex === 'F' ? 'Female' : patient.sex === 'M' ? 'Male' : patient.sex ? 'Other' : null, formatIndianMobile(patient.phone)].filter(Boolean).join(' · ')}
        right={
          <>
            {canBill ? (
              <Link className="cta" href={`/bills/new?patient=${patient.id}`}>
                New bill
              </Link>
            ) : null}
            {canPay ? (
              <Link className="cta secondary-cta" href={`/receipts/new?patient=${patient.id}`}>
                Record payment
              </Link>
            ) : null}
            {/* Shown to anyone who could prescribe (owner, doctors), even before their profile exists: the page says how (QA 9 Nov). */}
            {prescriber || (branch && canDo(ctx, 'rx.write', branch)) ? (
              <Link className="cta secondary-cta" href={`/prescriptions/new?patient=${patient.id}`}>
                Write prescription
              </Link>
            ) : null}
            {canBook ? (
              <Link className="cta secondary-cta" href={`/appointments/new?patient=${patient.id}`}>
                Book appointment
              </Link>
            ) : null}
            {canQueue && !visit ? <AddToQueue patientId={patient.id} /> : null}
            {visit ? (
              <Link className="pill due" href="/queue">
                Token {visit.token} · {VISIT_LABEL[visit.status]}
              </Link>
            ) : null}
            {canAnywhere(ctx, 'patient.edit') ? (
              <Link className="link" href={`/patients/${patient.id}/edit`}>
                Edit details
              </Link>
            ) : null}
          </>
        }
      />
      {stopInfo ? <StopReminders patientId={patient.id} stopped={stopInfo.stopped} /> : null}
      {!branch ? <div className="callout">Pick a branch in the branch menu to bill this patient or take a payment.</div> : null}

      <div className="tiles four">
        <div className="tile">
          <div className="k">{formatINR(work?.todoPaise ?? ZERO)}</div>
          <div className="l">Still to do{work && work.pending.length > 0 ? ` · ${work.pending.length} item${work.pending.length > 1 ? 's' : ''}` : ''}</div>
        </div>
        <div className={`tile${work && work.doneUnbilledCount > 0 ? ' alert' : ''}`}>
          <div className="k">{formatINR(work?.doneUnbilledPaise ?? ZERO)}</div>
          <div className="l">Done, not billed{work && work.doneUnbilledCount > 0 && canBill ? <> · <Link className="link" href={`/bills/new?patient=${patient.id}`}>Bill it</Link></> : null}</div>
        </div>
        <div className="tile">
          <div className="k">{formatINR(work?.billedPaise ?? ZERO)}</div>
          <div className="l">Billed · {formatINR(work?.paidPaise ?? ZERO)} paid</div>
        </div>
        <div className={`tile${bal > 0 ? ' alert' : bal < 0 ? ' good' : ''}`}>
          <div className="k">{formatINR(Math.abs(bal) as Paise)}</div>
          <div className="l">{bal > 0 ? 'Owes the clinic' : bal < 0 ? 'Paid in advance' : 'Nothing owed'}</div>
          {reminders.map((r) => (
            <div key={r.branchId} className="tile-action">
              {reminders.length > 1 ? <span className="small">{dueByBranch.get(r.branchId)?.name}: {formatINR(r.amountPaise)} · </span> : null}
              <RemindButton
                patientId={r.patientId}
                branchId={r.branchId}
                href={r.href}
                amountLabel={formatINR(r.amountPaise)}
                lastLabel={r.lastSentAt ? remindedLabel(r.lastSentAt) : null}
                confirmOldSystem={clinic.parallelRun}
              />
            </div>
          ))}
        </div>
      </div>

      {allergies ? <div className="callout warn allergy" role="note"><strong>Allergies:</strong> {allergies}</div> : null}

      {rxs.length > 0 ? (
        <Card title="Prescriptions">
          <ul className="plain">
            {rxs.map((r) => (
              <li key={r.id}>
                <Link className="link" href={`/prescriptions/${r.id}`}>{r.ref}</Link> · {displayDate(r.issuedOn)} · {r.doctor} · {r.count} medicine{r.count > 1 ? 's' : ''}
                {r.status === 'replaced' ? <span className="pill credit"> Replaced</span> : null}
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      {plans.length > 0 || canPlan ? (
        <Card title="Treatment plans" action={canPlan ? <Link className="link" href={`/plans/new?patient=${patient.id}`}>+ New plan</Link> : undefined}>
          {plans.length === 0 ? <p className="muted small">No plan yet. Make one to give the patient an estimate and track work over several sittings.</p> : null}
          <ul className="plain plan-list">
            {plans.map((p) => (
              <li key={p.id}>
                <Link className="link strong" href={`/plans/${p.id}`}>{p.title}</Link> <span className="muted small">{p.ref} · {p.doctorName}</span>{' '}
                <span className={`pill${p.status === 'cancelled' ? ' credit' : p.status === 'completed' ? ' paid' : ''}`}>{PLAN_LABEL[p.status]}</span>
                <div className="muted small">
                  {p.totals.doneCount}/{p.totals.count} done · estimate {formatINR(p.totals.estimateTotalPaise)} · billed {formatINR(p.totals.billedPaise)}
                  {p.totals.todoPaise > 0 && p.status !== 'cancelled' ? ` · ${formatINR(p.totals.todoPaise)} to do` : ''}
                </div>
              </li>
            ))}
          </ul>
          {work && work.pending.length > 0 ? (
            <details>
              <summary className="small">Pending work ({work.pending.length})</summary>
              <ul className="plain small">
                {work.pending.map((i) => (
                  <li key={i.id}>{i.name}{i.toothNumber ? `, tooth ${i.toothNumber}` : ''} · sitting {i.session} · {formatINR((i.unitPricePaise * i.quantity) as Paise)} <span className="muted">({i.planTitle})</span></li>
                ))}
              </ul>
            </details>
          ) : null}
        </Card>
      ) : null}

      {appts.length > 0 ? (
        <Card title="Appointments">
          <ul className="plain">
            {appts.map((a) => (
              <li key={a.id}>
                <strong>{a.date === today ? 'Today' : shortDay(a.date)} at {a.time}</strong> with {a.providerName}
                {appts.some((x) => x.branchId !== a.branchId) || a.branchId !== branch ? ` at ${a.branchName}` : ''}
                {a.reason ? <span className="muted"> · {a.reason}</span> : null} <span className="pill">{APPOINTMENT_LABEL[a.status]}</span>{' '}
                <Link className="linkish small" href={`/appointments?date=${a.date}`}>Open day</Link>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      {canRecall || nextVisits.length > 0 ? (
        <Card title="Remind to come back">
          {/* Not a booking: a reminder for months ahead, no time. Booking at a time is "Book appointment" (QA 9 Nov). */}
          <p className="muted small">
            For a check-up or cleaning weeks or months from now; the Recalls list reminds you when it&apos;s due.
            {canBook ? (
              <>
                {' '}To see them at a set time, <Link className="link" href={`/appointments/new?patient=${patient.id}`}>book an appointment</Link>.
              </>
            ) : null}
          </p>
          {nextVisits.length > 0 ? (
            <ul className="plain">
              {nextVisits.map((r) => (
                <li key={r.id}>
                  <strong>{RECALL_LABEL[r.kind]}</strong> due {displayDate(r.dueOn)} <span className="muted small">({dueInWords(today, r.dueOn)})</span>
                  {nextVisits.length > 1 || r.branchId !== branch ? ` at ${r.branchName}` : ''}
                  {r.bucket === 'overdue' ? <span className="pill credit"> Overdue</span> : null}{' '}
                  {canDo(ctx, 'appointment.manage', r.branchId) && r.branchId === branch ? (
                    <Link className="link" href={`/appointments/new?patient=${patient.id}&date=${r.dueOn < today ? today : r.dueOn}`}>Book a time</Link>
                  ) : null}{' '}
                  {canDo(ctx, 'recall.manage', r.branchId) ? <CloseRecall recallId={r.id} label={`${RECALL_LABEL[r.kind]} for ${patient.fullName}`} /> : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted small">No reminder set.</p>
          )}
          {canRecall ? (
            <RecallForm
              patientId={patient.id}
              kinds={RECALL_KINDS.map((k) => ({ v: k, label: RECALL_LABEL[k] }))}
              defaults={Object.fromEntries(RECALL_KINDS.map((k) => [k, defaultDueOn(k, today, clinic.recallDays)]))}
              min={today}
              max={addDays(today, MAX_RECALL_DAYS)}
              today={today}
            />
          ) : null}
        </Card>
      ) : null}

      <Card title="Bills" flush>
        {bills.length === 0 ? (
          <Empty action={canBill ? { href: `/bills/new?patient=${patient.id}`, label: 'Create the first bill' } : undefined}>No bills yet.</Empty>
        ) : (
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Bill</th>
                  <th scope="col">Date</th>
                  <th scope="col">Branch</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="num">Total</th>
                  <th scope="col" className="num">Due</th>
                </tr>
              </thead>
              <tbody>
                {bills.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <Link className="link mono" href={`/invoices/${b.id}`}>
                        {b.number}
                      </Link>
                    </td>
                    <td>{displayDate(b.issuedOn)}</td>
                    <td>{b.branchName}</td>
                    <td>
                      <StatusPill status={b.status} />
                    </td>
                    <td className="num">{formatINR(b.totalPaise)}</td>
                    <td className={`num${b.duePaise > 0 ? ' strong due-text' : ' muted'}`}>{b.duePaise > 0 ? formatINR(b.duePaise) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {payments.length > 0 ? (
        <Card title="Payments" flush>
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Payment</th>
                  <th scope="col">Date</th>
                  <th scope="col">Branch</th>
                  <th scope="col">Paid by</th>
                  <th scope="col" className="num">Amount</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id} className={p.cancelledAt ? 'muted' : undefined}>
                    <td>
                      <Link className="link mono" href={`/receipts/${p.id}`}>{p.cancelledAt ? <s>{p.number}</s> : p.number}</Link>
                      {p.cancelledAt ? <div className="small">Cancelled: {p.cancelReason}</div> : null}
                    </td>
                    <td>{displayDate(p.receivedOn)}</td>
                    <td>{p.branchName}</td>
                    <td>{MODE_LABEL[p.mode] ?? p.mode}</td>
                    <td className="num">{p.cancelledAt ? <s>{formatINR(p.amountPaise as Paise)}</s> : formatINR(p.amountPaise as Paise)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}

      <Card title="Account statement" note="Every bill and payment, with the running balance" flush>
        {account.statement.length === 0 ? (
          <Empty>No entries yet.</Empty>
        ) : (
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Entry</th>
                  <th scope="col">Detail</th>
                  <th scope="col" className="num">Amount</th>
                  <th scope="col" className="num">Balance</th>
                </tr>
              </thead>
              <tbody>
                {account.statement.map((e, i) => (
                  <tr key={i}>
                    <td>{displayDate(e.occurredOn)}</td>
                    <td>{ENTRY_LABEL[e.entryType] ?? e.entryType}</td>
                    <td className="mono small">{statementText(e.narration)}</td>
                    <td className="num">{e.amountPaise < 0 ? `−${formatINR(Math.abs(e.amountPaise) as Paise)}` : formatINR(e.amountPaise)}</td>
                    <td className="num strong">{formatINR(e.runningBalancePaise)}</td>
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
