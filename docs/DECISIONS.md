# Architecture decisions

Short records of choices that would be expensive or confusing to revisit
without knowing why they were made. Add to this file rather than rediscovering
an argument six months from now.

---

## ADR-001 — TypeScript end to end

**Date:** 2026-09-13 · **Status:** accepted

The product must work on desktop web and mobile web, with a possible native app
later. A patient app is explicitly out of scope (patients get WhatsApp and a
browser link, no download), so the real native candidate is a chairside tablet
for Phase 1 charting.

An installable PWA covers nearly all of that — full screen, home-screen icon,
service-worker caching for flaky clinic wifi — and the BRD only requires
graceful degradation, not true offline-first. Where a PWA would not be enough is
direct device integration for imaging (RVG sensors, DICOM), which is unknown
until the hardware survey in BRD Q6.

So: one language across every surface, with a clean API boundary so an
Expo client can be added without a rewrite.

**Rejected: Django.** Its strongest argument was Python's `Decimal` for money —
but money is stored as integer paise regardless of language (ADR-002), which
mostly dissolves that advantage. The free Django admin is a real loss; we accept
it and will build a minimal internal ops screen in Phase 0 rather than pretend
we won't need one.

---

## ADR-002 — Money is integer paise, with no decimal library

**Date:** 2026-09-13 · **Status:** accepted

`src/domain/money.ts` is the only place money arithmetic happens. Amounts are
integers of paise. Construction from a float throws. Rates are basis points, not
fractions. Multiplication goes through `BigInt` so large amounts cannot silently
exceed `Number.MAX_SAFE_INTEGER` mid-calculation.

`allocate()` carries a hard guarantee: splitting an amount always sums back
exactly to that amount. Receipt allocation across invoices, CGST/SGST splitting
and ITC apportionment all depend on it.

**Why not a decimal library:** it would be a dependency in the hottest, most
security-relevant path in the system, and it invites the habit of holding
decimal rupees somewhere. Integer paise makes the wrong thing hard to express.

---

## ADR-003 — Supabase now, portable by design

**Date:** 2026-09-13 · **Status:** accepted

Supabase in the Mumbai region gives Postgres, auth and file storage in one, in
an Indian region, which satisfies the data-residency requirement (BRD NFR-04).

Two constraints keep migration cheap:

- **Auth is referenced only through our own interface.** Feature code never
  imports the Supabase client directly. `users.authSubject` is our reference to
  whatever the provider calls the identity.
- **No Supabase-specific SQL.** Tenancy is enforced in the application data
  layer, not through RLS policies. This costs us Supabase's best feature; we
  take that deliberately so that moving to plain Postgres is a weekend rather
  than a rewrite, and so tenancy is enforced exactly as the BRD specifies.

**Revisit when:** the infra bill becomes material, or RLS would materially
reduce the risk of a cross-tenant read.

---

## ADR-004 — CGST and SGST are split, not computed independently

**Date:** 2026-09-13 · **Status:** accepted

Total tax is computed once at the full rate, then divided in two using
`allocate()`. The obvious alternative — computing each half at half the rate —
rounds twice and can drift a paisa, so that CGST + SGST does not equal the tax
actually charged.

A one-paisa discrepancy on a tax return is exactly the sort of thing an auditor
circles, and exactly the sort of thing that destroys a practice owner's
confidence in software they are being asked to trust with their books.

See `tax.test.ts` → "never loses a paisa on an odd tax split".

---

## ADR-005 — Balances are derived, never cached

**Date:** 2026-09-13 · **Status:** accepted

A patient's balance is the sum of their ledger entries, computed on read. There
is no balance column on the patient row, and there should never be one.

A cached total will eventually disagree with the entries behind it. When that
happens in financial software, you have not got a stale cache — you have got a
customer who no longer believes any number the system shows them. If the
derivation becomes slow, the answer is a materialised view that can be rebuilt
from the entries, not a column that is written to.

Same rule for invoice outstanding amounts and day-book totals.

---

## ADR-006 — Rounding conventions

**Date:** 2026-09-13 · **Status:** accepted

- **Tax and rate application:** half away from zero. That is what Indian tax
  practice expects and what a human re-checking the arithmetic will do.
- **`floor` and `ceil`:** mean what `Math.floor` and `Math.ceil` mean — toward
  −∞ and +∞, not toward or away from zero. A negative half-paisa floors to −1.
  Anything wanting truncation-toward-zero must say so explicitly.
- **Invoice totals:** rounded to the nearest whole rupee, with the difference
  recorded on the invoice as `roundingPaise`, so the document reconciles.

---

## ADR-007 — Clinical artifacts are separate typed tables, not one jsonb column

**Date:** 2026-09-17 · **Status:** accepted (records PRD Q8, settled 2026-09-13)

Each specialty attaches its structured clinical data as its own child tables
referencing `encounter_id` (`dental_chart_entry`, `perio_exam`, later an
aesthetics artifact). `encounters` keeps only what every specialty shares:
`encounter_type`, `specialty_module_id`, a universal `soap_note` and coded
`diagnosis_codes`.

**Why:** real foreign keys, indexes and queries on data a medico-legal dispute
will ask about ("what did tooth 36 look like at visit 4"); consistency with a
domain layer that already prefers explicit types; and no forty nullable
dental-only columns on `encounters`.

**Rejected: one jsonb column with a Zod discriminated union.** Ships a new
specialty faster, but moves integrity from Postgres into application code and
makes cross-patient clinical reporting slow and fragile. A new specialty is
already only one migration plus one registry entry, so jsonb buys little.

---

## ADR-008 — Provider is separate from User

**Date:** 2026-09-17 · **Status:** accepted

A `User` is a login. A `Provider` is a clinician the practice bills and pays
for: org-scoped, carrying council registration number, specialty and
`engagement_type` (`owner_partner | salaried | associate | visiting`), with
branch-scoped `provider_memberships`. `providers.user_id` is nullable.
Clinical and financial foreign keys (`doctor_id` on appointments, encounters,
procedures, price lists, payout rules) point at `providers`, not `users`.

**Why:** a visiting specialist may be billed and paid for without ever having
a login; a practice manager has a login and is not a provider; and a doctor
floating across branches must be one identity so production rolls up without
joining on names. Employment terms belong to the provider, not to access
control (see ADR-009).

**Invariant:** a membership with role `doctor` requires the user to be linked
to an active provider.

---

## ADR-009 — Seven roles, capability-checked, granted per branch

**Date:** 2026-09-17 · **Status:** accepted

Roles: `owner`, `branch_manager`, `doctor`, `clinical_assistant`,
`front_desk`, `accountant`, `auditor`.

A user may hold several grants. A grant with `branch_id = null` is org-wide.
`owner` is only ever org-wide. Code never checks a role name: it checks a
capability (`invoice.issue`, `day.reopen`, `finance.view_branch`,
`payout.view_own`…) against a role→capability matrix held as data in
`src/domain/permissions.ts`, so the role list can change without touching
feature code.

| Capability | owner | branch_manager | doctor | clinical_assistant | front_desk | accountant | auditor |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Register / edit patient demographics | ✓ | ✓ | ✓ | ✓ | ✓ | | |
| View clinical record | ✓ | ✓ | ✓ | ✓ | | | |
| Record encounter, diagnosis, prescription (sign) | | | ✓ | | | | |
| Draft clinical notes / chart for a doctor to sign | | | ✓ | ✓ | | | |
| Issue invoice, take receipt | ✓ | ✓ | ✓ | | ✓ | | |
| Discount above threshold, credit note, write-off | ✓ | ✓ | | | | | |
| Close day | ✓ | ✓ | | | ✓ | | |
| Reopen a locked day | ✓ | | | | | | |
| Own production and payout | ✓ | ✓ | ✓ | | | | |
| Branch P&L, all doctors' figures, GST papers | ✓ | ✓ (own branches) | | | | ✓ | ✓ read |
| Exports (Tally, full data) | ✓ | | | | | ✓ | |
| Catalogue and price lists | ✓ | ✓ (branch overrides) | | | | | |
| Manage users | ✓ | ✓ (own branch, not owner) | | | | | |
| Audit log | ✓ | | | | | | ✓ |

An owner who is also a dentist holds `owner` + `doctor`. Clinical signing is
deliberately **not** in `owner`: signing a prescription needs a registered
dentist, not an owner. Accountants and auditors never see clinical data (DPDP
data minimisation). Auditor grants carry an expiry (`memberships.expires_at`).

**Why not the six generic roles in PRD v1.0** (org_admin, branch_admin,
clinician, front_desk, accountant, auditor)? The case for them is real: fewer
roles, and "clinician" sounds specialty-neutral. It fails on one point that
matters: `clinician` puts assistants, hygienists and nurses in the same bucket
as the dentist, so either assistants can sign diagnoses and prescriptions (a
medico-legal problem) or the dentist cannot. That split has to exist.
`org_admin`/`branch_admin` also read like IT roles to a clinic owner, and
`owner`/`branch_manager` already appear in the schema, seed and Phase-0 PRD.

**Why the schema's `associate_doctor` is dropped:** the case for keeping it is
that associates must not see branch money. But no doctor who is not an owner
or manager should see branch money, salaried or not — so the role grants
nothing `doctor` doesn't. What does differ is how they are paid, which is
`providers.engagement_type` plus `payout_rules`. Keeping pay terms inside
access control means that promoting an associate to partner silently changes
what they can see. Removing a Postgres enum value later is painful; removing
it before the first migration costs nothing.

`assistant` becomes `clinical_assistant` so the same role covers dental
assistants, derma therapists and nurses without renaming later.

**Deferred, not rejected:** an org policy limiting doctors to patients
booked with them, for chains with visiting consultants. It is a policy
setting, not a role.

---

## ADR-010 — Document numbering: 16-character, per-branch, per-FY series

**Date:** 2026-09-17 · **Status:** accepted (format to be seen by the CA
together with PRD Q4)

CGST Rules 46(b) (tax invoice), 49 (bill of supply), 50 (receipt voucher) and
53 (credit note) require a **consecutive serial number of at most 16
characters, using only letters, digits, `-` and `/`, unique for a financial
year**, in one or several series. The format proposed on 2026-09-13
(`KNP/2026-27/000123`, 18 characters) breaks that rule and is withdrawn.

| Series | Format | Example | Length |
| --- | --- | --- | --- |
| Sales documents | `BBB/YY-YY/NNNNN` | `KNP/26-27/00123` | 15 |
| Receipts | `BBBR/YY-YY/NNNNN` | `KNPR/26-27/00123` | 16 |
| Credit notes | `BBBC/YY-YY/NNNNN` | `KNPC/26-27/00012` | 16 |

- `BBB` is the branch code: exactly three uppercase letters or digits, unique
  in the org, **immutable once a document has been issued**.
- `YY-YY` is the Indian financial year (April–March); the counter resets each
  FY. That is standard practice, and carrying the FY keeps numbers unique
  across years, so a patient's two `00123`s never meet.
- Five digits give 99,999 documents per branch per series per year. The
  formatter **throws** past that or past 16 characters, with a test at the
  limit. It never silently widens.
- One sales series covers every sale document. Under GST its title depends on
  what it contains: a **tax invoice** (all taxable), a **bill of supply** (all
  exempt), or an **invoice-cum-bill of supply** (Rule 46A: mixed, to an
  unregistered person — every patient). Title is computed at issue from the
  lines. If each title had its own series, a draft whose lines changed would
  change series. An unregistered branch issues a plain bill from the same
  series with no GST particulars.
- A number is assigned **at issue, never at draft**, inside the issuing
  transaction, from a locked `invoice_series` row. A voided document keeps
  its number and stays visible, so the series has no holes.

**Uniqueness is really per GSTIN.** GST registration is per state, so two
branches in one state share a GSTIN. Branch codes keep their series apart.
This also means registration status is a property of the org in a state, not
a free per-branch flag: the data layer must stop two same-state branches
disagreeing on `gst_registered`/`gstin`.

**Rejected:** one org-wide counter (branches block each other and a branch
cannot be read off the number); separate series per document title (see
above); dropping the FY (legal, but every year repeats numbers).

---

## ADR-011 — Staff sign in with an emailed one-time code

**Date:** 2026-09-17 · **Status:** accepted for Phase 1

Email is the identity. Staff enter their email, receive a **6-digit code**,
and type it in. No passwords in Phase 1. Implemented behind
`src/lib/auth` with a Supabase adapter (`signInWithOtp` / `verifyOtp`, with
the magic-link template changed to send `{{ .Token }}`).

**Why a code, not a magic link:** a reception PC is often not where the staff
member reads email. A link opened on a phone signs in the phone, not the desk.
A code works across devices.

**Why not passwords:** the case for them is speed — no trip to the inbox. But
staff sign in about once a day on long sessions, so the saving is small.
Meanwhile shared reception passwords end up on sticky notes, and shared logins
destroy the audit trail this product sells on. Phone OTP may still fit front
desks better, but it costs per SMS and needs DLT registration in India, so it
waits.

**Conditions before any real clinic uses it:**
- **Custom SMTP** (Resend, Postmark or SES). Supabase's built-in sender
  allows about 2 emails an hour and is for development only.
- **One email per person, no shared accounts.** Onboarding says so
  explicitly.
- Sessions long enough for a clinic day (target: 12-hour idle timeout,
  re-auth at most daily). Sensitive actions such as day reopen and write-off
  re-verify with a fresh code later.
- A rejected email address (not invited) gets a generic response, so the form
  cannot be used to enumerate staff.

**Revisit when:** a design partner's front desk finds the daily code friction
real, or SMS/WhatsApp OTP cost is folded into the model.

---

## ADR-012 — Pilot 0 posture: parallel run, deferred controls, minimal auth

**Date:** 2026-10-17 · **Status:** accepted for Pilot 0 only (KS decision, 17 Oct)

Both Dr Vij branches keep their incumbent software as the system of record and
enter the same work into Chairside for a few days. KS chose speed over the
Phase 1 gates for this window. Consequences:

- **Deferred, each with the trigger that brings it back:** row-level security
  and composite FKs (before a second org exists); PITR, the downtime runbook,
  the CA gate and the DPA (before any clinic stops using its incumbent); MFA,
  PIN switching and an append-only audit log (before go-live or any non-family
  clinic); the ADR-008 providers table and ADR-009 role rename (Phase 1).
  Doctors are `users` rows without passwords until then.
- **Kept:** authentication on every page and server action, invite-only
  accounts, minimal personal data (name, phone, age, sex, referral), Indian
  hosting, secrets outside the repo, daily backups, and a `T` test document
  series so no Chairside bill is mistaken for a legal one.
- **Auth for Pilot 0 is our own minimal password login** (scrypt, database
  sessions, httpOnly cookie, rate-limited) behind `src/lib/auth`, instead of
  ADR-011's emailed codes. It removes the SMTP and Supabase-Auth dependencies
  for a ten-user invite-only test. ADR-011 is the target for Phase 1; the
  interface is shaped so the swap touches only `src/lib/auth`.
- **Data is disposable** and will be wiped before any real go-live, so schema
  changes during Pilot 0 need no data migration.
- Voiding an invoice changes its status and writes a reversing ledger entry;
  amounts on posted rows are never updated. Linking a procedure to the invoice
  line that billed it is the one other permitted update.

## ADR-013 — Signed-out actions answer "signed out" instead of redirecting (Sprint 1, T29)

**Status:** accepted (CTO), 28 Oct 2026.

A form submitted after the 12-hour session expired used to bounce through the
middleware to `/login` with no message and land on the dashboard, losing the
form (QA Q13).

- Server-action POSTs (requests carrying a `next-action` header) now pass the
  middleware without a session cookie. Every action still checks the session
  in the database before any read or write (`getContext()` → `signedOut()`),
  and the access sweep in `e2e/01-access.spec.ts` proves real action ids with
  no or a forged cookie return only the signed-out answer. Only sign-in and
  invite acceptance are public.
- The client (`useActionForm`) turns that answer into
  `/login?next=<this page>&reason=expired`; the login page says "You were
  signed out. Nothing was saved." and returns to `next` after sign-in.
- `next` is accepted only through `safeNext()` (`src/lib/nav/safe-next.ts`):
  a same-origin relative path with exactly one leading `/`; schemes, `//`,
  backslashes, encoded variants and control characters fall back to `/`.
- **Rule for new actions:** start with `const ctx = await getContext(); if
  (!ctx) return signedOut('<name>');`. Never use `requireContext()` in an
  action.

Also recorded from Sprint 1:
- `procedures_performed` gains `dismissed_at/by/reason`. Marking unbilled work
  "not done" is the second permitted update on that table (after linking the
  billing line); the row is never deleted (T28).
- `usage_events` is telemetry for the pilot scorecard (kind, user, branch,
  duration, time; never patient data, never amounts). It is not audited and
  has no retention job yet; delete it with the rest of the pilot data (T26).

## ADR-014 — WhatsApp is click-to-send; UPI QR is drawn in-house (Sprint 2)

**Status:** accepted (CTO + CPO), 29 Oct 2026. KS to confirm.

- **WhatsApp v1 is `wa.me` click-to-send only.** Chairside builds the message
  and a person presses Send in their own WhatsApp. No Business API, no BSP, no
  per-message cost, no number stored for the owner (the day summary opens
  `wa.me/?text=`, so the sender picks the chat). Revisit only when reminder
  data shows demand (CTO standing position, S9 cost-bearing endpoints).
- **Message text never carries clinical detail** (CLAUDE.md): patient
  reminders hold the first name, branch, amount, UPI ID and branch phone;
  the day summary holds totals only. Tests assert both.
- **Reminders are logged, the text is not.** `payment_reminders` is
  append-only (org, branch, patient, amount, who, when) with RLS enabled. The
  amount is recomputed on the server from open bills, never taken from the
  browser. New capability `patient.remind`: owner, branch manager, front desk.
- **Pilot 0 guard:** while bills are in the test series, a reminder needs a
  tick that the amount was checked in the old software.
- **UPI QR codes are drawn on the server** as inline SVG with
  `qrcode-generator` (MIT, zero dependencies), never by a hosted QR service,
  which would see every amount and UPI ID. The link follows the NPCI linking
  spec (`pa`, `pn`, `am`, `cu`, `tn`), without `tr`/`mc` because a small
  clinic's UPI ID may be personal. `pa` is left unencoded (some UPI apps do
  not decode `%40`) and is re-validated against a strict pattern first.
- The UPI ID is owner-only (`branch.manage`) and audited with the branch. A
  QR is not proof of payment; staff still record the payment by hand.
- The day-close streak counts closes, never zero variance, so nobody is
  rewarded for fudging a cash count.

## ADR-015 — Front-desk records: waiting room, recalls, patient edits, owner export (Sprint 3)

**Status:** accepted (CTO + CPO), 29 Oct 2026. KS to confirm.

- **Waiting room (`visits`)** holds who arrived, their token (1, 2, 3… per
  branch per business day, unique), and status times. **Never a complaint or
  clinical note.** Only today's queue changes; status moves forward with one
  undo (In chair → Waiting); every change is audited. "Seen, not billed" is
  derived (Done, with no issued bill and no recorded work that day at that
  branch), never stored.
- **Recalls** keep one open recall per patient per branch (partial unique
  index). Kinds are generic words (check-up, cleaning, continue treatment,
  review). The WhatsApp text says "your next visit", never a treatment
  (ADR-014). The reminder count and time are kept; the text is not.
- **Patient edit** is an UPDATE to a non-financial master row, audited with
  the before and after of changed fields only. **Known limit:** invoices don't
  snapshot the patient's name, so an edit renames old test-series bills too.
  **Before G1 (the real bill series), invoices must snapshot the buyer name
  and mobile at issue.**
- **Password reset link** reuses the one-time invite: owner only, never for
  yourself. The old password works until the link is used; using it ends every
  session. It replaces the GitHub workflow for forgotten passwords.
- **Export** is owner-only (`data.export`, org-wide grant), served by GET
  route handlers with `no-store`, and CSV cells are defused against spreadsheet
  formulas. Each export is audited with its kind and row count, never the data.
- **zod 4.6.7** replaces zod 3 (advisory GHSA-mrhx-c7xc-m3w5). No code changes
  were needed; the full suite is green. Dev-only advisories in vitest and
  esbuild remain and don't reach production; upgrade vitest separately.

## ADR-016 — "+ New item" on the bill (7 Nov 2026)

**Context.** KS, testing as owner: adding a treatment that isn't on the price
list meant leaving the bill for Settings → Price list. Until now the bill took
only price-list items, priced by the server, with discounts needing a reason.
That rule exists to stop leakage (no typed prices at the desk) and to keep a
GST treatment and HSN/SAC on every line. It was a consequence of T8/T15/T24,
never a decision taken on the bill screen itself.

**Decision.** Anyone with `catalogue.manage` (owner only) gets "+ New item" on
the bill: name (prefilled from the search), price, GST treatment, and HSN/SAC
and rate when taxable. It saves to the org-wide price list through the same
validation, audit and capability as Settings, with a code picked for them
(RCT, RCT-2…), then adds the line. The bill is still priced from the list.

**Not decided (KS).** Whether front desk or managers may add items, or a
one-off "Other" line with a typed price. Today they see "Only the owner can add
items to the price list."

## ADR-017 — Providers built (implements ADR-008), Sprint 4 (8 Nov 2026)

**Decision.** `providers` and `provider_branches` (weekly days and hours per branch, slot length, colour,
registration details, a hashed private calendar token). The six `doctor_id` columns (price lists,
appointments, encounters, procedures, invoices, payout rules) now reference `providers`; the column names
stay `doctor_id` to keep the change small.

**Migration 0007 is one step, not expand-then-contract,** because production held only the demo clinic.
Each existing doctor became a provider **with the same id as their user row**, so no issued bill or other
posted row was updated (convention 5). New providers get their own ids; the test fixture deliberately gives
providers ids different from users so mixing the two fails a test.

**Invariant (ADR-008):** granting `doctor` or `associate_doctor` (invite, command line, seed) creates or
extends the provider for that branch. Settings → Doctors (owner only, `provider.manage`) edits profiles,
adds visiting doctors without a login, sets hours per branch, deactivates, and issues the calendar link.

## ADR-018 — After KS's 9 Nov test: owner-doctors, booking confirmations, reminders vs bookings (9 Nov 2026)

**Owner who is also a doctor.** An owner presses "Add me as a doctor" (Settings → Doctors, or the
prescription page): a provider linked to their own login at every branch, engagement `owner_partner`.
Owners already hold `rx.write`; the profile is what makes them a prescriber. Idempotent, audited
(`provider.self_add`), and it reactivates a deactivated profile.

**Booking reaches the patient by WhatsApp, not email.** After booking or moving, the day page offers
"Send … a WhatsApp confirmation": click-to-send (ADR-014), time, place and a Google Calendar
"add event" link; no doctor name, treatment or reason (CLAUDE.md). The doctor's side stays the private
one-way calendar feed (LET-170). **Not built: emailed calendar invites** — they need an email provider
(a paid account and a secret), patients' email addresses (we don't collect them) and consent ⚖️.
Revisit with the WhatsApp API in Q1 2027 (LET-177).

**A reminder is not a booking.** The patient-page box is "Remind to come back" (date only, with "in
about 6 months" beside it) and links to booking. Booking an appointment closes that patient's open
reminders at that branch (`recall.close`, audited), so Recalls stops chasing someone already booked.
A later cancellation does not reopen the reminder (support playbook: set it again).

## ADR-019 — Tenant isolation in the database, step 1 of 2 (Sprint 7, 10 Nov 2026)

**Amends ADR-012** ("RLS before org #2"). Self-serve sign-up makes org #2 a click away, so the policies
land now. **Step 1 (this sprint):** migration 0014 creates role `chairside_app` (NOLOGIN, no BYPASSRLS),
a `tenant_isolation` policy on every table with `org_id` (and on `organisations`), and `auth_lookup`
policies for the sign-in tables, keyed on `SET LOCAL app.org_id` / `app.auth_lookup`. **The running app is
unchanged**: it connects as the table owner, which bypasses RLS. `src/services/rls.db.test.ts` proves the
policies under a login in that role across two clinics, every table, and fails if a new `org_id` table has
no policy.

**Step 2 (next, separate change, KS action needed):** a login in `chairside_app` with its own password in
Vercel as `DATABASE_URL`; every request's queries run in a transaction that sets `app.org_id` (auth paths
set `app.auth_lookup`); the whole db and browser suites pass under that role before the switch.
**Sign-up (`SIGNUP_ENABLED=1`) stays off until step 2 is live.**

## ADR-020 — Reminders your way: rules, wording, Today's messages (Sprint 8, 10 Nov 2026)

**Why.** KS: one clinic wants "1 hour before", another five reminders, a third its own words; that
must not be a support ticket. **What.** Owner-only Settings → Reminders: rules (right after booking;
N minutes/hours/days before; after a missed appointment; after a visit; when a come-back is due; money
owed every N days up to M times), optional per branch, each pointing at a wording (`message_templates`,
English or Hindi) with variables `{first_name} {clinic} {branch} {date} {time} {address} {phone}
{calendar_link} {amount_due} {upi_id}` and `{doctor}` only when the owner switches it on (off by
default, ADR-018's no-clinical-detail rule holds: there is no treatment or reason variable). A line whose
details are all missing is dropped.

**Mode 1 (now, ₹0):** "Today's messages" lists what is due at the active branch; the desk taps Send
(WhatsApp click-to-send from the clinic's own number, ADR-014) or Skip. **Mode 2** (automatic, WhatsApp
Business API with approved templates) is Q1 2027 and reuses the same planner.

**How (amends the CTO brief).** The brief proposed a `message_jobs` outbox recomputed on every booking
change. We plan **on read** instead: pure functions in `src/domain/messages.ts` turn appointments,
visits, open come-backs and dues into due messages each time the queue is read, and `message_sends`
records what was sent or skipped under a unique key (`rule:appointment:start` and similar). So a moved
appointment re-plans itself (new start, new key), a cancelled one drops its reminders, and nothing can
go stale. Mode 2's cron calls the same planner and writes the same log. **Guardrails:** at most 6 per
appointment (rule save and planner), quiet hours (default 21:00–08:00; before an early appointment the
reminder goes the evening before), no reminder due before the booking was made, only the latest due
reminder per appointment is shown (a missed one is replaced, not sent late), a patient's STOP is honoured
under every rule (`patients.messages_stopped_at`; the manual buttons are unchanged).

**No change for existing clinics.** No rules → the queue is empty, the sidebar shows no Messages link,
the patient page shows no STOP line, and the planner runs no queries. New tables have RLS policies and
grants for `chairside_app` (ADR-019).

**Also Sprint 8, same principle (owner setting, default = old behaviour):** doctor leave
(`provider_leave`; refuses booking/moving into it, lists bookings to move, never cancels them);
discount limit per role (`role_discount_caps`; none by default, owner never capped, checked only when a
line has a discount); per-treatment appointment length and come-back gap on price-list items; per-clinic
come-back gaps (defaults 182/182/7/30 days, as before).

## ADR-021 — Clinic feedback on bills (Dr Vij parallel run, 23 Dec 2026)

**Printed bill.** The tooth prints on its own line under the treatment, and the totals say "Treatment",
not "Treatment (exempt)". HSN/SAC is not printed when no line on the bill charges GST. A bill that charges
GST still prints it. This is display only: the code and tax treatment stay on every line, on the bill
screen and in the Bill lines export. ⚖️ Whether a GST-registered clinic must print HSN/SAC on an
exempt-only bill (bill of supply, CGST Rule 49) is for the CA, before the real bill series starts.

**Discount reason is optional** (KS, 23 Dec). It was required (BIL-02) and stopped the desk issuing a bill.
Limits per role (Sprint 8) still apply, and the bill still records the amount and who issued it.

## ADR-022 — Public help centre, compiled into the code (LET-185, 23 Dec 2026)

**Why.** The Product Manual lived outside the code and fell three releases behind. **What.** `/help` is
public (KS, 23 Dec): 40 articles in `src/content/help/*.md`, search in the browser, a "?" on every screen
(`SCREEN_HELP` in `src/domain/help.ts`), "What's new". It replaces the Product Manual.

**Public means:** `src/middleware.ts` skips `/help` in its matcher; the pages import no service, read no
session and no database. `help.test.ts` refuses internal names and phone numbers. Pictures come only from
the invented demo clinic (`npm run help:shots`). Still `noindex`, like the rest of the site.

**Articles are compiled** (`npm run help:build` → `src/lib/help/articles.generated.ts`), not read from disk.
Nearly every save calls `revalidatePath('/', 'layout')`, which also clears the help pages; the next visit
rebuilds them on the server, where the `.md` files don't exist. The first version read files and returned
404 after any save. `19-help.spec.ts` covers it.

**Staying true.** In an article, **bold means words exactly as on screen**. `help.test.ts` checks each one
against the source, so renaming a button fails the build until its article is updated. A new screen without
a `SCREEN_HELP` entry fails too. "Who can do this" and the role table come from `permissions.ts`.
The test proves the words exist, not that the steps are right: read the steps on the screen.

## ADR-023 — Chairside Admin, the demo clinic and the website (KS, 23 Dec 2026)

**Why.** Setting up a clinic meant editing a JSON file and running GitHub Actions. KS asked for one master
console, only for him; a demo clinic for sales; and a website. Sales is KS and Dr Anshul; KS provisions.

**Chairside Admin** (`src/console`, `src/app/console`). The operator is not a clinic user: separate tables,
cookie and password, plus a code from an authenticator app (TOTP) and eight one-use recovery codes. The first
set-up needs KS signed in to Chairside *and* his current password; there is no other way to create an operator.
Sessions last 2 hours idle, 12 at most; five wrong tries lock it for 15 minutes. Every action goes to `operator_log`, which a
trigger makes append-only. It shows counts and dates about a clinic, **never patients or bills**, and has no
"sign in as". Console tables carry `clinic_id`, not `org_id`, on purpose: they are about a clinic, not owned by
one, so they sit outside the tenant rules (ADR-019), with RLS on and nothing granted to `chairside_app`.

**Prepare and claim.** KS types name, city and owner; the clinic is made with a starter list of 42 treatments
at ₹0 and nobody can sign in. The owner opens a one-time link (14 days, stored hashed), accepts the terms and
chooses a password. No one else ever knows it. Sales may fill in real prices; the owner confirms them.

**Trial.** 14 days from the claim, then view-only. View-only is applied to the person's grants
(`viewOnly`), so every service that checks a capability refuses to write, not just the screens. It leaves
looking and exporting. It is worked out on each request; no nightly job. Existing clinics are plan `pilot`,
which never expires.

**Demo clinic.** "Chairside Clinic Demo" is rebuilt whole by one button: two branches, 90 days of
work, dated back from today. The builder refuses any clinic without `is_demo`. Phone numbers are `00000…`, so
nobody real can be messaged. Demo links work until they expire (1, 7 or 30 days) or KS switches them off, and sign the visitor in as a demo user only.

**Website.** Same app, public pages (`src/app/(site)`), no clinic data. Rule: it may only claim what works
today; anything else sits under "not yet" or "planned". Closed to search engines until `SITE_HOST` is set.

**GST.** The starter list puts taxable goods at 5%: the 12% rate ended on 22 Sep 2025. The older defaults in
`tax.ts` (12% prosthetics, 18% retail) are **not** changed here. ⚖️ KS and the CA decide.

**Not built, on purpose.** Switching a clinic from test bills to real ones (needs the CA; ADR-012), taking
payment for Chairside, and signing in as a clinic. **Before clinics outside the family:** RLS step 2
(LET-152) and a nightly backup that works. ⚖️ Terms and privacy text are drafts for a lawyer.

## ADR-024 — Workspaces: an ID, real bills per clinic, and a sandbox beside live (KS, 28 Dec 2026)

**Why.** The live clinic was still printing "TEST BILL" two weeks after go-live, because test bills were one
setting for the whole deployment (ADR-012). KS asked for a workspace ID and for every workspace to have a
place to practise. These are one idea: a **workspace** is the clinic; it has a **live** side and a **sandbox**
side; test bills belong in the sandbox.

**Workspace ID.** Six digits shown as `CS-482-716`: five random, the last a Damm check digit, so any one wrong
digit or swapped pair is caught. Digits survive a phone call in any language; random, because 1, 2, 3 would tell
each clinic how many we have; `CS-` isn't stored, so a new product name changes nothing. The database makes it
(a column default) and a trigger refuses to change it. **It names a clinic; it never proves who is asking**, and
nothing may be unlocked with it. Rows still join on the uuid. `seed` and `invite` accept it, and refuse a name
that fits two clinics.

**Real bills** (amends ADR-012; `CHAIRSIDE_TEST_SERIES` is gone). The owner switches in Settings → Real bills
after two ticks: we bill only here, and our CA has seen a printed bill. Each bill and payment stores whether it
is a test, so old ones say so for ever. Real numbers are counted apart (`real_last_number`) and start at 1. It
can be undone until the first real document. Bills and payments now keep the patient's name as written that day,
which ADR-015 required first. ⚖️ Refused for a clinic with a GST-registered branch, and a clinic on real bills
can't register a branch for GST by itself: GST rates and layout still need a CA.

**Sandbox: agreed design, not built yet.** The columns exist (`sandbox_of`, `live_user_id`, `sessions.env`); no
code uses them. It is a second `organisations` row, not a flag on every table: everything is already kept apart
by `org_id`, so no query can mix the two by forgetting a filter. Signing in always starts live. It copies set-up,
never patients. It needs an unmistakable look, a guard for a second tab left on the other side, messages that
can't reach a real patient, and no UPI ID. The database already refuses real bills in one.

**UX basics (audit, 28 Dec).** Saved things are shown as a list; Edit opens one and saving returns to the list.
A list that shows part of something says how much there is. No internal names or pilot words on a clinic's screen.
