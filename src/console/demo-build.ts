import { randomBytes, randomUUID } from 'node:crypto';
import { and, eq, sql } from 'drizzle-orm';
import type { PgTable } from 'drizzle-orm/pg-core';
import { getDb, type Tx } from '@/db/client';
import * as s from '@/db/schema';
import { addDays, businessDate, financialYear, financialYearShort } from '@/domain/dates';
import { DENOMINATIONS } from '@/domain/ledger';
import type { Paise } from '@/domain/money';
import { formatDocumentNumber, type DocumentType } from '@/domain/numbering';
import { PROVIDER_COLOURS } from '@/domain/providers';
import { STARTER_MEDICINES } from '@/domain/starter-medicines';
import { STARTER_TREATMENTS, starterRow } from '@/domain/starter-prices';
import { computeInvoice, type TaxCategory } from '@/domain/tax';
import { hashPassword } from '@/lib/auth/password';
import { UserFacingError } from '@/services/context';
import { SUGGESTED_RULES, SUGGESTED_TEMPLATES, todaysMessages } from '@/services/messages';
import { testSeriesEnabled } from '@/services/util';
import {
  DEMO_ALLERGIES, DEMO_CASH_OUT, DEMO_CLINIC_NAME, DEMO_HOURS, DEMO_PRICES, DEMO_REFERRALS, DEMO_RX, DEMO_STAFF, DEMO_STOCK,
  FIRST_F, FIRST_M, JOURNEYS, seeded, SURNAMES, type DemoStaff, type DoctorKey, type Journey, type Step, type Work,
} from './demo-data';
import { logOperator, type Operator } from './log';

/**
 * Build "Chairside Clinic Demo" (ADR-023): two branches, eight staff, three
 * months of visits ending today. Bills come out of the same computeInvoice and
 * number format as real ones, so every screen adds up.
 *
 * Rebuilding deletes the old demo first. That is the only bulk delete in
 * Chairside, so it is fenced three ways: the row must be marked is_demo, it is
 * locked and re-checked inside the same transaction, and every statement is
 * limited to that one clinic's id.
 */

type B = 'BAN' | 'KOT';
type Row<T extends PgTable> = T['$inferInsert'];
const HISTORY_DAYS = 90;
const AHEAD_DAYS = 12;
/** Six months ago, a few busy days, so that some cleanings are due about now. */
const OLD_BLOCK = [-188, -180] as const;
const SLOTS_LUNCH: [number, number] = [13 * 60 + 30, 14 * 60 + 30];
const TEETH: Record<string, string[]> = {
  M: ['16', '17', '26', '27', '36', '37', '46', '47'],
  F: ['11', '12', '21', '22'],
  W: ['18', '28', '38', '48'],
  C: ['54', '64', '74', '84', '75', '85'],
};

const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const instant = (day: string, minute: number) => new Date(Date.parse(`${day}T00:00:00+05:30`) + Math.round(minute * 60_000));
/** Mon=1 … Sun=7 */
const weekday = (day: string) => new Date(`${day}T00:00:00Z`).getUTCDay() || 7;

interface Patient {
  id: string;
  sex: 'F' | 'M';
  age: number;
  allergies: string | null;
  /** Bills not fully paid, oldest first. */
  open: { invoiceId: string; branch: B; due: number }[];
}
interface Course {
  patient: Patient;
  journey: Journey;
  branch: B;
  doctor: DoctorKey;
  step: number;
  teeth: Record<string, string>;
  plan: { id: string; items: Map<string, string[]> } | null;
}
interface Seen {
  course: Course;
  step: Step;
  slot: number;
  arrived: number;
  seated: number;
  done: number;
  appointmentId: string | null;
  walkIn: boolean;
}

export interface DemoRows {
  counts: Record<string, number>;
}

/** Everything the demo clinic holds, as rows ready to insert. No database access. */
export function demoRows(orgId: string, now: Date, passwordHash: string) {
  const rnd = seeded(20261223);
  const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(rnd() * xs.length)]!;
  const between = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
  const chance = (p: number) => rnd() < p;
  const weighted = <T,>(xs: readonly [T, number][]): T => {
    let r = rnd() * xs.reduce((a, [, w]) => a + w, 0);
    for (const [x, w] of xs) if ((r -= w) < 0) return x;
    return xs[xs.length - 1]![0];
  };

  const today = businessDate(now);
  const nowMinute = (now.getTime() - instant(today, 0).getTime()) / 60_000;
  // Whatever time it is built, the demo should look like the middle of a working day.
  const pretend = Math.min(18 * 60, Math.max(12 * 60 + 50, nowMinute));
  /** Nothing in the demo may be dated later than now. */
  const at = (day: string, minute: number) => {
    const t = instant(day, minute);
    return t > now ? new Date(now.getTime() - (pretend - Math.min(minute, pretend)) * 20_000 - 60_000) : t;
  };

  const out = {
    branches: [] as Row<typeof s.branches>[],
    users: [] as Row<typeof s.users>[],
    memberships: [] as Row<typeof s.memberships>[],
    providers: [] as Row<typeof s.providers>[],
    providerBranches: [] as Row<typeof s.providerBranches>[],
    providerLeave: [] as Row<typeof s.providerLeave>[],
    catalogueItems: [] as Row<typeof s.catalogueItems>[],
    roleDiscountCaps: [] as Row<typeof s.roleDiscountCaps>[],
    messageTemplates: [] as Row<typeof s.messageTemplates>[],
    messageRules: [] as Row<typeof s.messageRules>[],
    medicines: [] as Row<typeof s.medicines>[],
    rxTemplates: [] as Row<typeof s.rxTemplates>[],
    rxTemplateLines: [] as Row<typeof s.rxTemplateLines>[],
    patients: [] as Row<typeof s.patients>[],
    patientRegistrations: [] as Row<typeof s.patientRegistrations>[],
    appointments: [] as Row<typeof s.appointments>[],
    visits: [] as Row<typeof s.visits>[],
    encounters: [] as Row<typeof s.encounters>[],
    proceduresPerformed: [] as Row<typeof s.proceduresPerformed>[],
    treatmentPlans: [] as Row<typeof s.treatmentPlans>[],
    treatmentPlanItems: [] as Row<typeof s.treatmentPlanItems>[],
    invoiceSeries: [] as Row<typeof s.invoiceSeries>[],
    invoices: [] as Row<typeof s.invoices>[],
    invoiceLines: [] as Row<typeof s.invoiceLines>[],
    receipts: [] as Row<typeof s.receipts>[],
    receiptAllocations: [] as Row<typeof s.receiptAllocations>[],
    ledgerEntries: [] as Row<typeof s.ledgerEntries>[],
    dayBooks: [] as Row<typeof s.dayBooks>[],
    expenses: [] as Row<typeof s.expenses>[],
    recalls: [] as Row<typeof s.recalls>[],
    prescriptions: [] as Row<typeof s.prescriptions>[],
    prescriptionLines: [] as Row<typeof s.prescriptionLines>[],
    stockItems: [] as Row<typeof s.stockItems>[],
    stockMovements: [] as Row<typeof s.stockMovements>[],
  };

  // ── The clinic ─────────────────────────────────────────────────────────────
  const branchId: Record<B, string> = { BAN: randomUUID(), KOT: randomUUID() };
  const branchInfo = {
    BAN: { name: 'Baner', gstRegistered: true, gstin: '27AAAAA0000A1Z5', addressLine: '12 Sample Street, Baner', pincode: '411045' },
    KOT: { name: 'Kothrud', gstRegistered: false, gstin: null, addressLine: '4 Example Lane, Kothrud', pincode: '411038' },
  };
  for (const b of ['BAN', 'KOT'] as const) {
    out.branches.push({
      id: branchId[b], orgId, code: b, city: 'Pune', state: 'Maharashtra', phone: '0000000000', ...branchInfo[b],
      defaultFloatPaise: 200_000, upiId: 'chairside.demo@invalid', upiPayee: 'Chairside Clinic Demo',
      printName: DEMO_CLINIC_NAME, printAddress: `${branchInfo[b].addressLine}\nPune, Maharashtra ${branchInfo[b].pincode}`, printFooter: 'Sample bill from a made-up clinic.',
    });
  }
  const userId = new Map<DemoStaff['key'], string>();
  for (const p of DEMO_STAFF) {
    const id = randomUUID();
    userId.set(p.key, id);
    out.users.push({ id, orgId, fullName: p.fullName, email: p.email, passwordHash });
    for (const b of p.branches ?? [null]) out.memberships.push({ orgId, userId: id, role: p.role, branchId: b ? branchId[b] : null });
  }
  const uid = (k: DemoStaff['key']) => userId.get(k)!;
  out.memberships.push({ orgId, userId: uid('ananya'), role: 'doctor', branchId: null });
  const deskOf = { BAN: uid('priya'), KOT: uid('rohit') } as const;
  const doctorInfo: Record<DoctorKey, { q: string; sp: string; type: string; reg: string }> = {
    ananya: { q: 'BDS, MDS (Periodontics)', sp: 'Gums and implants', type: 'owner_partner', reg: 'DEMO-1001' },
    kabir: { q: 'BDS, MDS (Endodontics)', sp: 'Root canal', type: 'associate', reg: 'DEMO-1002' },
    sneha: { q: 'BDS, MDS (Orthodontics)', sp: 'Braces', type: 'visiting', reg: 'DEMO-1003' },
    farhan: { q: 'BDS', sp: 'General dentistry', type: 'associate', reg: 'DEMO-1004' },
  };
  const providerId = {} as Record<DoctorKey, string>;
  const doctors = Object.keys(DEMO_HOURS) as DoctorKey[];
  const sunday = weekday(today) === 7;
  doctors.forEach((d, i) => {
    providerId[d] = randomUUID();
    const inf = doctorInfo[d];
    out.providers.push({ id: providerId[d], orgId, userId: uid(d), fullName: DEMO_STAFF.find((x) => x.key === d)!.fullName, qualification: inf.q, specialty: inf.sp, engagementType: inf.type, registrationNumber: inf.reg, registrationCouncil: 'Demo Dental Council', colour: PROVIDER_COLOURS[i]!, slotMinutes: 30 });
    for (const b of ['BAN', 'KOT'] as const) {
      const h = DEMO_HOURS[d][b];
      if (h) out.providerBranches.push({ orgId, providerId: providerId[d], branchId: branchId[b], days: sunday && h.days.includes(6) ? [...h.days, 7] : h.days, startTime: h.from, endTime: h.to });
    }
  });
  out.roleDiscountCaps.push({ orgId, role: 'front_desk', maxBp: 1000 });

  const items = new Map<string, { id: string; name: string; price: number; taxCategory: TaxCategory; hsn: string; rate: number }>();
  for (const t of STARTER_TREATMENTS) {
    const id = randomUUID();
    const row = starterRow(t);
    const price = DEMO_PRICES[t.code] ?? 0;
    items.set(t.code, { id, name: t.name, price: price * 100, taxCategory: t.taxCategory, hsn: row.hsnSacCode, rate: row.gstRateBp });
    out.catalogueItems.push({ id, orgId, defaultPricePaise: price * 100, ...row, ...(t.code === 'SCAL' ? { recallDays: 182, recallKind: 'cleaning' } : {}) });
  }

  const tpl = new Map<string, string>();
  for (const t of SUGGESTED_TEMPLATES) {
    const id = randomUUID();
    tpl.set(t.key, id);
    out.messageTemplates.push({ id, orgId, name: t.name, language: t.language, body: t.body });
  }
  for (const r of SUGGESTED_RULES) out.messageRules.push({ orgId, trigger: r.trigger, offsetMinutes: r.offsetMinutes, everyDays: r.everyDays ?? null, maxTimes: r.maxTimes ?? null, templateId: tpl.get(r.template)! });

  const meds = new Map<string, (typeof STARTER_MEDICINES)[number] & { id: string }>();
  for (const m of STARTER_MEDICINES) {
    const id = randomUUID();
    if (!meds.has(m.name)) meds.set(m.name, { ...m, id });
    out.medicines.push({ id, orgId, name: m.name, strength: m.strength || null, form: m.form, dose: m.dose || null, frequency: m.frequency || null, days: m.days ? Number(m.days) : null, instructions: m.instructions || null });
  }
  const medLine = (name: string, sortOrder: number) => {
    const m = meds.get(name)!;
    return { medicineId: m.id, dose: m.dose || null, frequency: m.frequency || null, days: m.days ? Number(m.days) : null, instructions: m.instructions || null, sortOrder };
  };
  for (const [key, name, code] of [['extraction', 'After an extraction', 'EXTS'], ['rootcanal', 'Root canal', 'RCTM'], ['gum', 'Gum treatment', 'DEEP']] as const) {
    const id = randomUUID();
    out.rxTemplates.push({ id, orgId, name, catalogueItemId: items.get(code)!.id, advice: DEMO_RX[key].advice });
    DEMO_RX[key].medicines.forEach((m, i) => out.rxTemplateLines.push({ orgId, templateId: id, ...medLine(m, i) }));
  }

  // ── Patients ───────────────────────────────────────────────────────────────
  const names = new Set<string>();
  const files: Record<B, number> = { BAN: 0, KOT: 0 };
  const registered = new Set<string>();
  function newPatient(ages: [number, number], when: Date): Patient {
    const sex = chance(0.54) ? 'F' : 'M';
    let fullName: string;
    do fullName = `${pick(sex === 'F' ? FIRST_F : FIRST_M)} ${pick(SURNAMES)}`;
    while (names.has(fullName));
    names.add(fullName);
    const id = randomUUID();
    const age = between(...ages);
    const allergies = chance(0.05) ? pick(DEMO_ALLERGIES) : null;
    out.patients.push({ id, orgId, fullName, phone: `00000${String(10_000 + names.size * 37).slice(-5)}`, sex, approximateAge: age, ageRecordedOn: businessDate(when), referralSource: weighted(DEMO_REFERRALS), allergies, createdAt: when });
    return { id, sex, age, allergies, open: [] };
  }
  function register(p: Patient, b: B, when: Date) {
    const key = `${b}${p.id}`;
    if (registered.has(key)) return;
    registered.add(key);
    files[b] += 1;
    out.patientRegistrations.push({ orgId, branchId: branchId[b], patientId: p.id, fileNumber: `${b}-${String(files[b]).padStart(4, '0')}`, registeredAt: when });
  }

  // ── Numbers ────────────────────────────────────────────────────────────────
  const series = new Map<string, { b: B; fy: string; type: DocumentType; n: number }>();
  function nextNumber(b: B, type: DocumentType, day: string): { number: string; financialYear: string } {
    const fy = financialYear(day);
    const key = `${b}|${fy}|${type}`;
    const cur = series.get(key) ?? { b, fy, type, n: 0 };
    cur.n += 1;
    series.set(key, cur);
    return { financialYear: fy, number: formatDocumentNumber({ branchCode: b, documentType: type, fyShort: financialYearShort(day), sequence: cur.n, testSeries: testSeriesEnabled() }) };
  }
  const estimateNo: Record<B, number> = { BAN: 0, KOT: 0 };
  const rxNo: Record<B, number> = { BAN: 0, KOT: 0 };

  // ── Courses of treatment ───────────────────────────────────────────────────
  const toothFor = (c: Course, w: Work) => (w.tooth ? (c.teeth[w.tooth] ??= pick(TEETH[w.tooth]!)) : null);
  function startCourse(doctor: DoctorKey, branch: B, when: Date, simple: boolean): Course {
    const fits = JOURNEYS.filter((j) => (j.who === 'any' ? doctor !== 'sneha' : j.who.includes(doctor)) && (!simple || (j.steps.length === 1 && j.steps[0]!.recall)));
    const journey = weighted((fits.length ? fits : JOURNEYS.slice(0, 1)).map((j) => [j, j.weight] as [Journey, number]));
    return { patient: newPatient(journey.ages, when), journey, branch, doctor, step: 0, teeth: {}, plan: null };
  }
  function writePlan(c: Course, day: string, when: Date) {
    if (!c.journey.plan) return;
    const id = randomUUID();
    estimateNo[c.branch] += 1;
    const plan = { id, items: new Map<string, string[]>() };
    out.treatmentPlans.push({ id, orgId, branchId: branchId[c.branch], patientId: c.patient.id, doctorId: providerId[c.doctor], estimateNumber: estimateNo[c.branch], title: c.journey.plan, status: 'accepted', acceptedAt: when, createdBy: uid(c.doctor), createdAt: when });
    c.journey.steps.slice(1).forEach((st, i) => {
      for (const w of st.work) {
        const itemId = randomUUID();
        plan.items.set(`${i + 1}|${w.code}`, [...(plan.items.get(`${i + 1}|${w.code}`) ?? []), itemId]);
        const it = items.get(w.code)!;
        out.treatmentPlanItems.push({ id: itemId, orgId, planId: id, catalogueItemId: it.id, toothNumber: toothFor(c, w), quantity: w.qty ?? 1, unitPricePaise: it.price, session: i + 1, status: 'planned', createdAt: when });
      }
    });
    c.plan = plan;
  }

  const cash = new Map<string, number>();
  const active = new Set<string>();

  /** What happened in the chair and at the desk for one finished visit. */
  function finish(v: Seen, day: string, mode: 'bill' | 'unbilled' | 'nothing') {
    const c = v.course;
    const { patient: p, branch: b } = c;
    const doneAt = at(day, v.done);
    register(p, b, at(day, v.arrived));
    if (v.course.step === 0 && c.journey.steps.length > 1) writePlan(c, day, doneAt);
    if (mode === 'nothing') return;

    const encounterId = randomUUID();
    out.encounters.push({ id: encounterId, orgId, branchId: branchId[b], patientId: p.id, doctorId: providerId[c.doctor], occurredOn: day, appointmentId: v.appointmentId, createdAt: doneAt });
    const lines = v.step.work.map((w) => {
      const it = items.get(w.code)!;
      const tooth = toothFor(c, w);
      const procedureId = randomUUID();
      const qty = w.qty ?? 1;
      const proc: Row<typeof s.proceduresPerformed> = { id: procedureId, orgId, branchId: branchId[b], encounterId, patientId: p.id, doctorId: providerId[c.doctor], catalogueItemId: it.id, quantity: qty, unitPricePaise: it.price, toothNumber: tooth, performedAt: doneAt };
      out.proceduresPerformed.push(proc);
      const planned = c.plan?.items.get(`${c.step}|${w.code}`)?.shift();
      if (planned) Object.assign(out.treatmentPlanItems.find((x) => x.id === planned)!, { status: 'done', procedureId, doneAt });
      return { w, it, tooth, proc, qty };
    });
    if (c.plan && c.step === c.journey.steps.length - 1) out.treatmentPlans.find((x) => x.id === c.plan!.id)!.status = 'completed';

    if (v.step.rx && doctorInfo[c.doctor].reg && chance(0.92)) {
      const rx = DEMO_RX[v.step.rx];
      rxNo[b] += 1;
      const id = randomUUID();
      out.prescriptions.push({ id, orgId, branchId: branchId[b], patientId: p.id, doctorId: providerId[c.doctor], rxNumber: rxNo[b], issuedOn: day, complaint: rx.complaint, advice: rx.advice, allergies: p.allergies, signedBy: uid(c.doctor), signedAt: doneAt });
      // A demo should never show penicillin given to someone allergic to it.
      const safe = rx.medicines.map((m) => (m === 'Amoxicillin' && p.allergies === 'Penicillin' ? 'Azithromycin' : m)).filter((m) => !(p.allergies === 'Aspirin' && /Ibuprofen|Aceclofenac/.test(m)));
      (safe.length ? safe : ['Paracetamol']).forEach((m, i) => {
        const x = meds.get(m)!;
        out.prescriptionLines.push({ orgId, prescriptionId: id, name: x.name, strength: x.strength || null, form: x.form, ...medLine(m, i) });
      });
    }
    if (v.step.recall && !out.recalls.some((r) => r.patientId === p.id && r.branchId === branchId[b])) {
      out.recalls.push({ orgId, branchId: branchId[b], patientId: p.id, dueOn: addDays(day, v.step.recall.days), kind: v.step.recall.kind, createdBy: deskOf[b], createdAt: doneAt });
    }
    if (mode === 'unbilled') return;

    // The bill: the same arithmetic, tax split and rounding as a real one.
    const billedAt = at(day, v.done + 4);
    const inf = branchInfo[b];
    const bill = computeInvoice(
      lines.map((l) => ({
        description: l.tooth ? `${l.it.name}, tooth ${l.tooth}` : l.it.name,
        quantity: l.qty,
        unitPricePaise: l.it.price as Paise,
        discountPaise: Math.round((l.it.price * l.qty * (l.w.off ?? 0)) / 100) as Paise,
        taxCategory: l.it.taxCategory,
        hsnSacCode: l.it.hsn,
        gstRateBp: l.it.rate,
        catalogueItemId: l.it.id,
        procedureId: l.proc.id,
      })),
      { gstRegistered: inf.gstRegistered, gstin: inf.gstin, placeOfSupplyState: 'Maharashtra' },
      'Maharashtra',
    );
    const invoiceId = randomUUID();
    const doc = nextNumber(b, 'sale', day);
    active.add(`${b}|${day}`);
    out.invoices.push({
      id: invoiceId, orgId, branchId: branchId[b], patientId: p.id, ...doc, issuedOn: day, status: 'issued', gstRegistered: inf.gstRegistered, gstin: inf.gstin,
      subtotalPaise: bill.subtotalPaise, discountPaise: bill.discountPaise, taxablePaise: bill.taxablePaise, exemptPaise: bill.exemptPaise, cgstPaise: bill.cgstPaise, sgstPaise: bill.sgstPaise, igstPaise: bill.igstPaise, roundingPaise: bill.roundingPaise, totalPaise: bill.totalPaise,
      doctorId: providerId[c.doctor], idempotencyKey: `demo-${invoiceId}`, createdBy: deskOf[b], createdAt: billedAt,
    });
    bill.lines.forEach((l, i) => {
      const lineId = randomUUID();
      lines[i]!.proc.invoiceLineId = lineId;
      out.invoiceLines.push({ id: lineId, orgId, invoiceId, lineNumber: l.lineNumber, catalogueItemId: l.catalogueItemId ?? null, procedureId: l.procedureId ?? null, description: l.description, quantity: l.quantity, unitPricePaise: l.unitPricePaise, discountPaise: l.discountPaise, taxCategory: l.taxCategory, hsnSacCode: l.hsnSacCode, gstRateBp: l.gstRateBp, taxableValuePaise: l.taxableValuePaise, cgstPaise: l.cgstPaise, sgstPaise: l.sgstPaise, igstPaise: l.igstPaise, lineTotalPaise: l.lineTotalPaise });
      const stock = stockSold.get(lines[i]!.w.code);
      if (stock) out.stockMovements.push({ orgId, branchId: branchId[b], stockItemId: stock, kind: 'sold', quantity: -l.quantity, invoiceLineId: lineId, createdBy: deskOf[b], createdAt: billedAt });
    });
    out.ledgerEntries.push({ orgId, branchId: branchId[b], patientId: p.id, entryType: 'invoice', amountPaise: bill.totalPaise, occurredOn: day, invoiceId, narration: doc.number, createdBy: deskOf[b], createdAt: billedAt });
    if (bill.totalPaise === 0) return;
    p.open.push({ invoiceId, branch: b, due: bill.totalPaise });

    // The payment, spread over what they owe at this branch, oldest bill first.
    const totalDue = p.open.reduce((x, o) => x + (o.branch === b ? o.due : 0), 0);
    const plan = v.step.pays ?? (c.journey.steps.length === 1 && day < addDays(today, -HISTORY_DAYS) ? 'all' : weighted([['all', 93], ['half', 5], ['later', 2]] as ['all' | 'half' | 'later', number][]));
    takePayment(p, b, day, v.done + 6, plan === 'all' ? totalDue : plan === 'later' ? 0 : plan === 'half' ? Math.min(totalDue, Math.round(bill.totalPaise / 2 / 50_000) * 50_000) : Math.min(totalDue, plan * 100));
    if (p.open.length && !debtors.includes(p)) debtors.push(p);
  }

  /** Everyone who owes something, so that some of them can come in and pay it later. */
  const debtors: Patient[] = [];
  function takePayment(p: Patient, b: B, day: string, minute: number, pay: number) {
    if (pay <= 0) return;
    const paidAt = at(day, minute);
    const modeOf = weighted([['upi', 56], ['cash', 27], ['card', 14], ['bank_transfer', 3]] as ['upi' | 'cash' | 'card' | 'bank_transfer', number][]);
    const receiptId = randomUUID();
    const rec = nextNumber(b, 'receipt', day);
    const reference = modeOf === 'cash' ? null : `DEMO${between(100000, 999999)}`;
    active.add(`${b}|${day}`);
    out.receipts.push({ id: receiptId, orgId, branchId: branchId[b], patientId: p.id, number: rec.number, receivedOn: day, mode: modeOf, reference, amountPaise: pay, idempotencyKey: `demo-${receiptId}`, createdBy: deskOf[b], createdAt: paidAt });
    if (modeOf === 'cash') cash.set(`${b}|${day}`, (cash.get(`${b}|${day}`) ?? 0) + pay);
    let left = pay;
    for (const o of p.open) {
      const use = o.branch === b ? Math.min(left, o.due) : 0;
      if (use <= 0) continue;
      out.receiptAllocations.push({ orgId, receiptId, invoiceId: o.invoiceId, amountPaise: use, createdAt: paidAt });
      o.due -= use;
      left -= use;
    }
    p.open = p.open.filter((o) => o.due > 0);
    out.ledgerEntries.push({ orgId, branchId: branchId[b], patientId: p.id, entryType: 'receipt', amountPaise: -pay, occurredOn: day, receiptId, narration: `${rec.number} · ${modeOf.replace('_', ' ')}${reference ? ` · ${reference}` : ''}`, createdBy: deskOf[b], createdAt: paidAt });
  }

  // ── Stock: opening receipt, weekly use ─────────────────────────────────────
  const stockSold = new Map<string, string>();
  const first = addDays(today, OLD_BLOCK[0]);
  for (const [i, st] of DEMO_STOCK.entries()) {
    const id = randomUUID();
    if (st.sells) stockSold.set(st.sells, id);
    out.stockItems.push({ id, orgId, kind: st.kind, name: st.name, unit: st.unit, reorderLevel: st.reorder, catalogueItemId: st.sells ? items.get(st.sells)!.id : null, createdAt: instant(first, 600) });
    for (const b of ['BAN', 'KOT'] as const) {
      const start = b === 'BAN' ? st.start : Math.ceil(st.start * 0.8);
      out.stockMovements.push({ orgId, branchId: branchId[b], stockItemId: id, kind: 'received', quantity: start, expiresOn: st.expiresIn ? addDays(today, st.expiresIn + (b === 'KOT' ? 30 : 0)) : null, unitCostPaise: st.cost * 100, createdBy: deskOf[b], createdAt: instant(first, 610) });
      // Used once a week; stops before it would run out.
      let left = start;
      for (let w = 12; w >= 1 && st.weekly > 0; w--) {
        const q = Math.max(1, st.weekly + ((w + i) % 3) - 1);
        if (left - q < Math.max(1, Math.floor(st.reorder / 2))) break;
        left -= q;
        out.stockMovements.push({ orgId, branchId: branchId[b], stockItemId: id, kind: 'used', quantity: -q, reason: 'Used in the clinic', createdBy: deskOf[b], createdAt: instant(addDays(today, -w * 7), 1130) });
      }
    }
  }

  // ── The calendar ───────────────────────────────────────────────────────────
  const waiting: { course: Course; dueOn: string }[] = [];
  function dayList(): { day: string; kind: 'old' | 'past' | 'today' | 'ahead' }[] {
    const days: { day: string; kind: 'old' | 'past' | 'today' | 'ahead' }[] = [];
    for (let n: number = OLD_BLOCK[0]; n <= OLD_BLOCK[1]; n++) days.push({ day: addDays(today, n), kind: 'old' });
    for (let n = -HISTORY_DAYS; n < 0; n++) days.push({ day: addDays(today, n), kind: 'past' });
    days.push({ day: today, kind: 'today' });
    for (let n = 1; n <= AHEAD_DAYS; n++) days.push({ day: addDays(today, n), kind: 'ahead' });
    return days.filter((d) => d.kind === 'today' || weekday(d.day) !== 7);
  }

  for (const { day, kind } of dayList()) {
    const wd = kind === 'today' && weekday(day) === 7 ? 6 : weekday(day);
    for (const b of ['BAN', 'KOT'] as const) {
      const seen: Seen[] = [];
      for (const d of doctors) {
        const h = DEMO_HOURS[d][b];
        if (!h || !h.days.includes(wd)) continue;
        const slots: number[] = [];
        for (let m = mins(h.from); m + 30 <= mins(h.to); m += 30) if (m + 30 <= SLOTS_LUNCH[0] || m >= SLOTS_LUNCH[1]) slots.push(m);
        const busy = kind === 'ahead' ? between(2, 5) : kind === 'today' ? between(8, 10) : between(4, 7);
        // Today's morning is full, so there is plenty to show even at breakfast.
        const chosen = slots.map((m) => [m, kind === 'today' && m < 13 * 60 ? 0 : rnd()] as const).sort((x, y) => x[1] - y[1]).slice(0, Math.min(busy, slots.length)).map(([m]) => m).sort((x, y) => x - y);
        for (const slot of chosen) {
          const i = waiting.findIndex((w) => w.dueOn <= day && w.course.doctor === d && w.course.branch === b);
          const follow = i >= 0 ? waiting.splice(i, 1)[0]!.course : null;
          if (kind === 'ahead' && !follow && chance(0.35)) continue;
          const createdAt = follow ? instant(addDays(day, -3), 1000) : instant(addDays(day, kind === 'ahead' ? -20 : -2), between(610, 1100));
          const course = follow ?? startCourse(d, b, kind === 'ahead' ? at(today, pretend - between(5, 90)) : at(day, slot - 12), kind === 'old');
          const step = course.journey.steps[course.step]!;
          const walkIn = !follow && kind !== 'ahead' && chance(0.3);
          const appointmentId = walkIn ? null : randomUUID();
          const past = kind !== 'ahead' && (kind !== 'today' || slot < pretend - 20);
          const noShow = past && !walkIn && kind !== 'old' && kind !== 'today' && chance(follow ? 0.05 : 0.07);
          const arrived = slot - between(-4, 12);
          const seated = Math.max(arrived + 2, slot + between(0, 14));
          const done = seated + between(18, 38);
          if (appointmentId) {
            const inRoom = kind === 'today' && past && done > pretend;
            const status = noShow ? 'no_show' : !past ? (chance(0.55) ? 'confirmed' : 'booked') : inRoom ? (seated > pretend ? 'arrived' : 'in_chair') : 'completed';
            out.appointments.push({ id: appointmentId, orgId, branchId: branchId[b], patientId: course.patient.id, doctorId: providerId[d], startsAt: instant(day, slot), endsAt: instant(day, slot + 30), status, reason: step.reason, createdBy: deskOf[b], createdAt: createdAt > now ? now : createdAt, updatedAt: createdAt > now ? now : createdAt });
          }
          if (kind === 'ahead') { register(course.patient, b, at(today, pretend)); continue; }
          if (noShow) { register(course.patient, b, at(day, slot)); if (chance(0.7)) waiting.push({ course, dueOn: addDays(day, 3) }); continue; }
          if (!past) { register(course.patient, b, at(day, pretend)); continue; }
          seen.push({ course, step, slot, arrived, seated, done, appointmentId, walkIn });
        }
      }
      if (kind === 'ahead') continue;

      // Right now there is always someone in the chair and someone waiting.
      if (kind === 'today') {
        const last = [...seen].sort((x, y) => x.slot - y.slot).slice(-3);
        const room = [[27, -6, 'in_chair'], [16, 11, 'arrived'], [5, 24, 'arrived']] as const;
        last.forEach((v, i) => {
          const [ago, seat, status] = room[i + 3 - last.length]!;
          Object.assign(v, { arrived: pretend - ago, seated: pretend + seat, done: pretend + seat + 32 });
          const a = v.appointmentId && out.appointments.find((x) => x.id === v.appointmentId);
          if (a) a.status = status;
        });
      }

      // Waiting room, in the order people arrived.
      seen.sort((x, y) => x.arrived - y.arrived || x.slot - y.slot);
      seen.forEach((v, i) => {
        const status = kind !== 'today' || v.done <= pretend ? 'done' : v.seated <= pretend ? 'in_chair' : 'waiting';
        out.visits.push({
          orgId, branchId: branchId[b], patientId: v.course.patient.id, businessDate: day, token: i + 1, status, appointmentId: v.appointmentId, createdBy: deskOf[b],
          arrivedAt: at(day, Math.min(v.arrived, pretend)), seatedAt: status === 'waiting' ? null : at(day, v.seated), doneAt: status === 'done' ? at(day, v.done) : null,
        });
        if (status !== 'done') register(v.course.patient, b, at(day, Math.min(v.arrived, pretend)));
      });

      // The desk, in the order people came out.
      const finished = seen.filter((v) => kind !== 'today' || v.done <= pretend).sort((x, y) => x.done - y.done);
      finished.forEach((v, i) => {
        const fromEnd = finished.length - 1 - i;
        const mode = kind === 'today' && b === 'BAN' && fromEnd === 0 ? 'nothing' : kind === 'today' && fromEnd <= (b === 'BAN' ? 2 : 1) && fromEnd >= 1 ? 'unbilled' : 'bill';
        finish(v, day, mode);
        const next = v.course.journey.steps[v.course.step + 1];
        // One in nine doesn't come back: that's what an unfinished plan looks like.
        if (next && kind !== 'old' && !chance(0.11)) {
          v.course.step += 1;
          waiting.push({ course: v.course, dueOn: addDays(day, next.gap) });
        }
      });

      // Some of what is owed comes in by itself: people drop by, or answer a reminder.
      if (kind === 'past') {
        for (const p of [...debtors]) {
          const due = p.open.reduce((x, o) => x + (o.branch === b ? o.due : 0), 0);
          if (due > 0 && chance(due > 1_500_000 ? 0.02 : 0.05)) takePayment(p, b, day, between(1110, 1150), due > 1_500_000 ? Math.round(due / 2 / 50_000) * 50_000 : due);
        }
      }

      // Cash out, then the day close.
      const key = `${b}|${day}`;
      let spent = 0;
      if (chance(0.4)) {
        spent = between(3, 22) * 2000;
        out.expenses.push({ orgId, branchId: branchId[b], category: 'petty_cash', description: pick(DEMO_CASH_OUT), amountPaise: spent, incurredOn: day, paidOn: day, paidFromDrawer: true, createdBy: deskOf[b], createdAt: at(day, 900) });
        active.add(key);
      }
      if (!active.has(key)) continue;
      if (kind === 'today') {
        out.dayBooks.push({ orgId, branchId: branchId[b], businessDate: day, status: 'open', openingFloatPaise: 200_000 });
        continue;
      }
      const expected = 200_000 + (cash.get(key) ?? 0) - spent;
      const off = chance(0.07) ? pick([-20_000, -15_000, -5_000, 5_000, 10_000]) : 0;
      const counted = expected + off;
      out.dayBooks.push({
        orgId, branchId: branchId[b], businessDate: day, status: 'closed', openingFloatPaise: 200_000, expectedCashPaise: expected, countedCashPaise: counted, variancePaise: off,
        varianceReason: Math.abs(off) > 10_000 ? 'Change given wrongly at the counter; checked with the desk.' : null, denominationCount: denominations(counted), closedBy: deskOf[b], closedAt: instant(day, between(1165, 1210)),
      });
    }
  }
  // Recalls for people already booked again would be closed by the real app.
  const bookedAhead = new Set(out.appointments.filter((a) => a.startsAt > now).map((a) => `${a.branchId}${a.patientId}`));
  // And most of the overdue ones have been dealt with, leaving a list someone would really work through.
  for (const r of out.recalls) if (r.dueOn < addDays(today, -2) && chance(0.8)) Object.assign(r, { status: 'done', closedBy: r.createdBy, closedAt: instant(r.dueOn, 700) });
  for (const r of out.recalls) if (r.status !== 'done' && bookedAhead.has(`${r.branchId}${r.patientId}`)) Object.assign(r, { status: 'done', closedBy: r.createdBy, closedAt: now });
  // Dr. Kabir is away next week.
  out.providerLeave.push({ orgId, providerId: providerId.kabir, startsOn: addDays(today, AHEAD_DAYS + 3), endsOn: addDays(today, AHEAD_DAYS + 5), note: 'Conference', createdBy: uid('ananya') });
  for (const x of series.values()) out.invoiceSeries.push({ orgId, branchId: branchId[x.b], financialYear: x.fy, documentType: x.type, lastNumber: x.n });
  return out;
}

function denominations(paise: number): Record<string, number> {
  let rupees = Math.round(paise / 100);
  const out: Record<string, number> = {};
  for (const d of DENOMINATIONS) {
    out[String(d)] = Math.floor(rupees / d);
    rupees -= out[String(d)]! * d;
  }
  return out;
}

/** Children before parents. demo.db.test.ts fails if a table with org_id is missing here. */
export const WIPE_ORDER = [
  'usage_events', 'payment_reminders', 'message_sends', 'message_rules', 'message_templates', 'role_discount_caps', 'provider_leave',
  'stock_movements', 'stock_items', 'prescription_lines', 'prescriptions', 'rx_template_lines', 'rx_templates', 'medicines',
  'treatment_plan_items', 'treatment_plans', 'recalls', 'visits', 'receipt_allocations', 'ledger_entries', 'receipts', 'invoice_lines', 'invoices', 'invoice_series',
  'procedures_performed', 'encounters', 'appointments', 'expenses', 'day_books', 'payout_rules', 'price_list_entries', 'catalogue_items',
  'patient_registrations', 'patients', 'operatories', 'provider_branches', 'providers', 'password_setup_tokens', 'sessions', 'memberships', 'users', 'branches', 'audit_log',
] as const;

const INSERT_ORDER = [
  'branches', 'users', 'memberships', 'providers', 'providerBranches', 'providerLeave', 'catalogueItems', 'roleDiscountCaps', 'messageTemplates', 'messageRules',
  'medicines', 'rxTemplates', 'rxTemplateLines', 'patients', 'patientRegistrations', 'appointments', 'visits', 'encounters', 'proceduresPerformed',
  'treatmentPlans', 'treatmentPlanItems', 'invoiceSeries', 'invoices', 'invoiceLines', 'receipts', 'receiptAllocations', 'ledgerEntries', 'dayBooks', 'expenses',
  'recalls', 'prescriptions', 'prescriptionLines', 'stockItems', 'stockMovements',
] as const satisfies readonly (keyof ReturnType<typeof demoRows>)[];

async function insertAll(tx: Tx, rows: ReturnType<typeof demoRows>): Promise<number> {
  let n = 0;
  for (const name of INSERT_ORDER) {
    const list = rows[name] as Record<string, unknown>[];
    const table = s[name] as PgTable;
    for (let i = 0; i < list.length; i += 500) await tx.insert(table).values(list.slice(i, i + 500) as never);
    n += list.length;
  }
  return n;
}

/** Create the demo clinic, or replace everything in it with fresh data ending today. */
export async function rebuildDemo(op: Pick<Operator, 'id'> | null, now = new Date()): Promise<{ clinicId: string; rows: number }> {
  // Nobody knows this password: the demo is only ever opened by a demo link.
  const passwordHash = await hashPassword(randomBytes(32).toString('base64url'));
  const built = await getDb().transaction(async (tx) => {
    // One rebuild at a time.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext('chairside-demo'))`);
    const found = await tx.select().from(s.organisations).where(eq(s.organisations.isDemo, true)).for('update');
    if (found.length > 1) throw new UserFacingError('There is more than one demo clinic. Nothing was changed.');
    let clinicId = found[0]?.id;
    if (clinicId) {
      for (const t of WIPE_ORDER) {
        // Procedures and bill lines point at each other; no constraint, so order is enough.
        await tx.execute(sql`delete from ${sql.identifier(t)} where org_id = ${clinicId} and exists (select 1 from organisations o where o.id = ${clinicId} and o.is_demo)`);
      }
    } else {
      const [o] = await tx.insert(s.organisations).values({ name: DEMO_CLINIC_NAME, plan: 'demo', isDemo: true, parallelRun: false, claimedAt: now }).returning({ id: s.organisations.id });
      clinicId = o!.id;
    }
    const rows = await insertAll(tx, demoRows(clinicId, now, passwordHash));
    await tx.update(s.organisations).set({ demoBuiltAt: now, name: DEMO_CLINIC_NAME, parallelRun: false, pausedAt: null }).where(eq(s.organisations.id, clinicId));
    await logOperator(tx, op, found[0] ? 'demo.rebuild' : 'demo.create', { clinic: { id: clinicId, name: DEMO_CLINIC_NAME } });
    return { clinicId, rows };
  });
  await sendOldMessages(built.clinicId, now);
  return built;
}

/** This desk keeps up: all but today's handful of messages went out yesterday. */
async function sendOldMessages(orgId: string, now: Date): Promise<void> {
  const db = getDb();
  const yesterday = instant(addDays(businessDate(now), -1), 18 * 60);
  const desks = await db.select({ id: s.users.id, name: s.users.fullName, branchId: s.memberships.branchId }).from(s.memberships).innerJoin(s.users, eq(s.users.id, s.memberships.userId)).where(and(eq(s.memberships.orgId, orgId), eq(s.memberships.role, 'front_desk')));
  for (const d of desks) {
    if (!d.branchId) continue;
    const ctx = { orgId, userId: d.id, userName: d.name, grants: [{ role: 'front_desk' as const, branchId: d.branchId }], branchIds: [d.branchId], activeBranchId: d.branchId };
    // Marking one message can bring up an older one behind it, so go round until the list is short.
    for (let round = 0; round < 8; round++) {
      const due = (await todaysMessages(ctx, d.branchId, now)).dueNow.sort((a, b) => b.dueAt.getTime() - a.dueAt.getTime()).slice(7);
      if (due.length === 0) break;
      await db.insert(s.messageSends).values(due.map((m) => ({ orgId, branchId: d.branchId!, patientId: m.patientId, ruleId: m.ruleId, key: m.key, outcome: 'sent', at: yesterday, by: d.id }))).onConflictDoNothing();
    }
  }
}
