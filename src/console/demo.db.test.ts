import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { eq, sql } from 'drizzle-orm';
import { closeDb, getDb } from '@/db/client';
import { operators, patients } from '@/db/schema';
import { addDays, businessDate } from '@/domain/dates';
import { contextFromSession } from '@/lib/auth/session';
import type { TenantContext } from '@/services/context';
import { getDaySummary } from '@/services/daybook';
import { issueBill } from '@/services/invoices';
import { todaysMessages } from '@/services/messages';
import { registerPatient } from '@/services/patients';
import { dashboard, receivables, unbilledProcedures } from '@/services/reports';
import { queueFor } from '@/services/visits';
import { closeStreaks } from '@/services/streak';
import { createFixture, key, type Fixture } from '@/test/fixtures';
import { rebuildDemo, WIPE_ORDER } from './demo-build';
import { createDemoLink, enterDemo, revokeDemoLink, listDemoLinks } from './demo-links';
import type { Operator } from './log';

let real: Fixture;
let op: Operator;
let owner: TenantContext;
let clinicId: string;
const one = async (q: ReturnType<typeof sql>) => Number(((await getDb().execute(q)) as unknown as { n: unknown }[])[0]!.n);

beforeAll(async () => {
  real = await createFixture();
  await registerPatient(real.ctx('desk'), { fullName: 'Real Patient', phone: '9822041155', sex: 'F', age: 30 });
  const [o] = await getDb().insert(operators).values({ email: `op-demo-${Date.now()}@test.local`, fullName: 'Op', passwordHash: 'x', totpSecret: 'x' }).returning();
  op = { id: o!.id, fullName: 'Op', email: o!.email };
  ({ clinicId } = await rebuildDemo(op));
  const { token } = await createDemoLink(op, { label: 'test', staffKey: 'ananya', days: 1 });
  const s = await enterDemo(token);
  owner = (await contextFromSession(s!.sessionId, 'all'))!.ctx;
}, 120_000);
afterAll(async () => {
  // Leave the shared test database as we found it: 24,000 demo rows would turn up in other tests' lookups.
  await getDb().transaction(async (tx) => {
    for (const t of WIPE_ORDER) await tx.execute(sql`delete from ${sql.identifier(t)} where org_id = ${clinicId}`);
  });
  await closeDb();
});

describe('the demo clinic', () => {
  it('knows about every table that holds clinic data', async () => {
    const rows = (await getDb().execute(sql`select c.table_name as t from information_schema.columns c join information_schema.tables t on t.table_name = c.table_name and t.table_schema = c.table_schema and t.table_type = 'BASE TABLE' where c.table_schema = 'public' and c.column_name = 'org_id'`)) as unknown as { t: string }[];
    expect(rows.map((r) => r.t).sort()).toEqual([...WIPE_ORDER].sort());
  });

  it('every balance adds up: ledger = bills less payments, per patient', async () => {
    const wrong = await one(sql`
      select count(*) as n from (
        select p.id, coalesce((select sum(amount_paise) from ledger_entries l where l.patient_id = p.id), 0) as ledger,
          coalesce((select sum(total_paise) from invoices i where i.patient_id = p.id), 0) - coalesce((select sum(amount_paise) from receipts r where r.patient_id = p.id), 0) as docs
        from patients p where p.org_id = ${clinicId}) x where ledger <> docs or ledger < 0`);
    expect(wrong).toBe(0);
    // Payments are fully set against bills, and no bill is overpaid.
    expect(await one(sql`select count(*) as n from receipts r where r.org_id = ${clinicId} and r.amount_paise <> (select coalesce(sum(a.amount_paise), 0) from receipt_allocations a where a.receipt_id = r.id)`)).toBe(0);
    expect(await one(sql`select count(*) as n from invoices i where i.org_id = ${clinicId} and i.total_paise < (select coalesce(sum(a.amount_paise), 0) from receipt_allocations a where a.invoice_id = i.id)`)).toBe(0);
    expect(await one(sql`select count(*) as n from invoices i where i.org_id = ${clinicId} and i.total_paise <> i.rounding_paise + (select sum(l.line_total_paise) from invoice_lines l where l.invoice_id = i.id)`)).toBe(0);
  });

  it('bill numbers run without gaps and in date order', async () => {
    const bad = await one(sql`
      select count(*) as n from (
        select right(number, 5)::int as seq, row_number() over (partition by branch_id, financial_year order by created_at, number) as pos,
          issued_on, lag(issued_on) over (partition by branch_id, financial_year order by number) as prev
        from invoices where org_id = ${clinicId}) x where seq <> pos or prev > issued_on`);
    expect(bad).toBe(0);
    expect(await one(sql`select count(*) as n from invoice_series s where s.org_id = ${clinicId} and s.document_type = 'sale' and s.last_number <> (select count(*) from invoices i where i.branch_id = s.branch_id and i.financial_year = s.financial_year)`)).toBe(0);
  });

  it('closed days match what the day-close screen works out itself', async () => {
    const books = (await getDb().execute(sql`select branch_id, business_date::text as d, expected_cash_paise as e, counted_cash_paise as c, variance_paise as v from day_books where org_id = ${clinicId} and status = 'closed' order by business_date desc limit 40`)) as unknown as { branch_id: string; d: string; e: string; c: string; v: string }[];
    expect(books.length).toBe(40);
    for (const b of books) {
      const s = await getDaySummary(owner, b.branch_id, b.d);
      expect(Number(s.expectedCashPaise), b.d).toBe(Number(b.e));
      expect(Number(b.c) - Number(b.e)).toBe(Number(b.v));
    }
  });

  it('looks alive today: a queue, bills, work not billed, dues and a long streak', async () => {
    const today = await dashboard(owner, owner.branchIds);
    for (const b of today) {
      expect(b.billCount, b.branchName).toBeGreaterThan(0);
      expect(b.outstandingPaise).toBeGreaterThan(0);
      expect(b.dayStatus).toBe('open');
    }
    expect((await unbilledProcedures(owner, owner.branchIds)).length).toBeGreaterThan(1);
    const q = await queueFor(owner, owner.branchIds);
    expect(q.length).toBeGreaterThan(8);
    expect(q.some((v) => v.seenNotBilled)).toBe(true);
    expect((await receivables(owner, owner.branchIds)).rows.length).toBeGreaterThan(20);
    expect([...(await closeStreaks(owner, owner.branchIds)).values()].every((n) => n > 40)).toBe(true);
  });

  it('has a short list of messages to send, not a month of them', async () => {
    const { token } = await createDemoLink(op, { label: 'desk msgs', staffKey: 'priya', days: 1 });
    const desk = (await contextFromSession((await enterDemo(token))!.sessionId, undefined))!.ctx;
    const q = await todaysMessages(desk, desk.branchIds[0]!);
    expect(q.dueNow.length).toBeGreaterThan(1);
    expect(q.dueNow.length).toBeLessThanOrEqual(12);
    expect(q.dueNow.every((m) => m.href)).toBe(true);
  });

  it('dates nothing after now except bookings and come-back dates', async () => {
    for (const [t, c] of [['visits', 'arrived_at'], ['visits', 'seated_at'], ['visits', 'done_at'], ['invoices', 'created_at'], ['receipts', 'created_at'], ['patients', 'created_at'], ['procedures_performed', 'performed_at'], ['appointments', 'created_at']] as const) {
      expect(await one(sql`select count(*) as n from ${sql.identifier(t)} where org_id = ${clinicId} and ${sql.identifier(c)} > now()`), `${t}.${c}`).toBe(0);
    }
  });

  it('holds no number that could reach a real person', async () => {
    expect(await one(sql`select count(*) as n from patients where org_id = ${clinicId} and phone !~ '^00000[0-9]{5}$'`)).toBe(0);
    expect(await one(sql`select count(*) - count(distinct phone) as n from patients where org_id = ${clinicId}`)).toBe(0);
    expect(await one(sql`select count(*) as n from users where org_id = ${clinicId} and email not like '%.invalid'`)).toBe(0);
  });

  it('works like a real clinic: the desk can make the next bill', async () => {
    const { token } = await createDemoLink(op, { label: 'desk', staffKey: 'priya', days: 1 });
    const desk = (await contextFromSession((await enterDemo(token))!.sessionId, undefined))!.ctx;
    const [p] = await getDb().select().from(patients).where(eq(patients.orgId, clinicId)).limit(1);
    const doc = (await getDb().execute(sql`select p.id from providers p join provider_branches b on b.provider_id = p.id where b.branch_id = ${desk.branchIds[0]} limit 1`)) as unknown as { id: string }[];
    const item = (await getDb().execute(sql`select id from catalogue_items where org_id = ${clinicId} and code = 'SCAL'`)) as unknown as { id: string }[];
    const r = await issueBill(desk, { patientId: p!.id, doctorId: doc[0]!.id, idempotencyKey: key(), mode: 'issue', lines: [{ catalogueItemId: item[0]!.id, quantity: 1 }] });
    expect(r.kind).toBe('issued');
  });

  it('rebuilds in place, and never touches a real clinic', async () => {
    const before = await one(sql`select count(*) as n from patients where org_id = ${real.orgId}`);
    const again = await rebuildDemo(op, new Date());
    expect(again.clinicId).toBe(clinicId);
    expect(await one(sql`select count(*) as n from organisations where is_demo`)).toBe(1);
    expect(await one(sql`select count(*) as n from patients where org_id = ${real.orgId}`)).toBe(before);
    expect(await one(sql`select count(*) as n from users where org_id = ${real.orgId}`)).toBeGreaterThan(3);
  }, 120_000);

  it('links stop when switched off, and only ever open the demo', async () => {
    const { token } = await createDemoLink(op, { label: 'off soon', staffKey: 'iyer', days: 7 });
    expect(await enterDemo(token)).not.toBeNull();
    const row = (await listDemoLinks()).find((l) => l.label === 'off soon')!;
    expect(row.useCount).toBe(1);
    await revokeDemoLink(op, row.id);
    expect(await enterDemo(token)).toBeNull();
    // Even a link row pointed at a real person's email opens nothing.
    const { token: t2 } = await createDemoLink(op, { label: 'tampered', staffKey: 'iyer', days: 7 });
    await getDb().execute(sql`update demo_links set demo_email = ${real.emails.owner} where label = 'tampered'`);
    expect(await enterDemo(t2)).toBeNull();
    await expect(createDemoLink(op, { label: 'x', staffKey: 'nobody', days: 7 })).rejects.toThrow();
  });
});

describe('dates', () => {
  it.each(['2026-12-27T03:00:00Z', '2027-04-02T17:30:00Z', '2027-03-31T19:00:00Z'])('can be built on a Sunday, early, late or just after 1 April (%s)', async (iso) => {
    // Dates after the real clock would break "not after now", so only the build itself is checked here.
    const { demoRows } = await import('./demo-build');
    const now = new Date(iso);
    const r = demoRows(clinicId, now, 'x');
    const today = businessDate(now);
    expect(r.invoices.filter((i) => i.issuedOn === today).length).toBeGreaterThan(3);
    expect(r.invoices.every((i) => (i.createdAt as Date) <= now)).toBe(true);
    expect(r.appointments.some((a) => (a.startsAt as Date) > new Date(Date.parse(`${addDays(today, 1)}T00:00:00+05:30`)))).toBe(true);
    const nums = r.invoices.map((i) => `${i.branchId}${i.number}`);
    expect(new Set(nums).size).toBe(nums.length);
  });
});

