# QA report

## Help centre and "just updated" message (LET-185, LET-186, ADR-022) — 23 Dec 2026
**Built on:** `main` `c8e6c33` · **Result:** pass. This change edits no earlier spec. The suites also passed on `e07b575` first, in the same workspace.
**The word check earned its keep on day one:** `c8e6c33` made discount reasons optional while the articles were being written; after rebasing, `help.test.ts` failed on the Discounts article by name.

| Suite | Result |
|---|---|
| `npm test` | 539 / 539 (+142: every on-screen word quoted in 40 articles exists in the source; links, pictures and roles exist; every screen has a "?" article; nothing internal in public text; search finds the right article for 13 real questions; compiled copy matches the files) |
| `npm run test:db` | 219 / 219 (no change here) |
| `npm run test:e2e` | 109 / 109 in one full run (+9 in `19-help`: public without sign-in while other pages still redirect; search; 404 page; "?" keeps a half-filled form; help survives a save; all 40 articles at 390 px with pictures; out-of-date form and sign-in page ask for a reload). axe clean |

| ID | Sev | Found | Fix |
|---|---|---|---|
| H-Q1 | S2 | Nearly every save calls `revalidatePath('/', 'layout')`, which clears the help pages; rebuilding them read files that aren't on the server → 404 after any save | Articles compiled into the code. Proven with the files removed: cache MISS, page still renders |
| H-Q2 | S2 | A sign-in page left open over an update crashed with "Application error" | `src/app/error.tsx` asks for a reload |
| H-Q3 | S3 | Old help and Getting started said mobile and name are enough to register; sex and age are required too | Both corrected |

**Known, not fixed:** the empty Recalls page says "under “Next visit”"; the card is called "Remind to come back". Next.js patch: LET-187.
**Not run:** the live site (needs KS's push).

## Sprints 7–9: set it up yourself, reminders your way, switch in a day — 10 Nov 2026
**Branch:** `v1/s9-switch` (contains S7, S8, S9) on top of `main` `520a849` · **Result:** pass. KS's rule for these sprints: no change to existing workflows; every earlier test must pass unchanged.

| Suite | Result |
|---|---|
| `npm test` | 395 / 395 (+53: branch codes, sign-up checks, email sender, leave, discount limits, reminder wording, timing, quiet hours, planner (moved, cancelled, imported, max 6, booked-too-late), import parsing (header names, day-first dates, am/pm), help) |
| `npm run test:db` | 218 / 218 (+54: add branch, clinic settings, forgot password, sign-up, RLS for every `org_id` table across two clinics (now 44 policies), "₹ due", per-treatment length and come-back, doctor leave (every branch, booking and moving refused, to-move list), discount limits (old behaviour without limits, refused before a number is taken, owner never capped), reminders (owner only, suggested set, max 6, wording must fit, `{doctor}` switch, queue with a fixed clock, send once, STOP, move re-plans, cancel drops, dues, paused rule, other clinic), come-back gaps, import (dry run writes nothing, any problem blocks all, changed-since-Check refused, skip existing, appointments matched by mobile and doctor name, clashes, leave), split payment (two receipts, idempotent resend, advance, same mode twice refused, all or nothing)) |
| `npm run test:e2e` | 100 / 100 in one full run (`16-self-serve`, `17-sprint8`, `18-sprint9` new; specs 01–15 untouched). axe clean on every new screen; new screens fit 390 px with no sideways scroll |
| Upgrade test | Data written by `main` `520a849`'s own suite (39 clinics, 68 bills, 25 receipts, 108 ledger rows, 372 audit rows) migrated 13 → 21: every count and money total identical; new settings at old-behaviour defaults; no appointment marked imported |
| Import timing | 1,000 patients: Check 34 ms, Import 1.6 s locally (~5,000 queries); est. 5–10 s on Vercel → Supabase Mumbai; route allowed 60 s |

**Regressions caught before merge (both fixed without touching old tests)**
| ID | Sev | Summary | Fix |
|---|---|---|---|
| S8-Q1 | S3 | Settings → Clinic gained "Save limits" and "Save gaps"; the Sprint 7 test's "Save" matched three buttons | New buttons are "Update discount limits" and "Update come-back gaps" |
| S9-Q1 | S2 | "Paid more than one way (part cash, part UPI)?" contained "UPI": the golden path's UPI chip lookup matched two buttons, and every spec that builds on the golden path failed after it | Renamed "Paid more than one way? Split the payment" |
| S9-Q2 | test | Split-payment spec billed at Demo Pune, whose day the golden path closes in a full run | Spec runs at Demo Kanpur, like 06, 10 and 13 |

**Not run:** RLS step 2 (app on the `chairside_app` login): needs KS to create the login in Supabase and set it in Vercel. Real email sending (no provider account yet). Hindi wording read by a native speaker.

## KS's 9 Nov test: owner-doctor, booking confirmation, reminder vs booking (ADR-018) — 9 Nov 2026
| Suite | Result |
|---|---|
| `npm test` | 342 / 342 (+7: "in about 6 months" wording; Google Calendar link; confirmation text names no doctor or treatment) |
| `npm run test:db` | 164 / 164 (+4: owner without a profile adds themselves and can prescribe at every branch; idempotent and audited; deactivated profile comes back; desk and manager refused; booking closes the reminder at that branch only) |
| `npm run test:e2e` | 87 / 87 (+2 in `15-qa-nov9`: reminder → Book a time → booked → WhatsApp confirmation (number, IST time, calendar link, no doctor or reason) → reminder closed; desk sees no Write prescription; owner does). `12-sprint3` updated to the new wording. axe clean |

| ID | Sev | Found by KS | Fix |
|---|---|---|---|
| N9-1 | S2 | "Next visit" box read as booking; no time; 9 May 2027 default unexplained | Renamed "Remind to come back", "in about 6 months" shown, links to booking, closes when booked |
| N9-2 | S2 | Owner login saw no way to write a prescription | Button shown to anyone who can prescribe; the page explains and offers "Add me as a doctor and continue" |
| N9-3 | S3 | Booking didn't reach the patient | WhatsApp confirmation with an add-to-calendar link after booking and on each upcoming row |

## Sprints 4–6 (LET-166…176) — 8 Nov 2026
**Branch:** `v1/sprint4-visit-day` on `4f1206d` · **Result:** pass

| Suite | Result |
|---|---|
| `npm test` | 335 / 335 |
| `npm run test:db` | 160 / 160 (permissions, audit and other-org refusal for every new service; overlap refused by Postgres; plan done → procedure → bill at the agreed price; signed prescription append-only; stock on hand derived, bill sale and cancel move stock) |
| `npm run test:e2e` | 85 / 85, two clean full runs (`14-sprints-4-6`: book, move, cancel, double booking refused, arrived → waiting room; doctor profile and calendar link; bill header; medicines and root canal template; plan → estimate → sitting done → billed → prescription from template; roles; stock; seven new screens fit 390 px). axe clean on every new screen |
| Upgrade test | Old version's test data (65 bills, 75 procedures, 157 logins) migrated through 0007–0012: 50 providers created, no bill or procedure left pointing at a missing doctor |
| `btree_gist` on Supabase | Available (not yet installed); migration 0008 installs it in `extensions` |

**Defects found and fixed**
| ID | Sev | Summary | Fix |
|---|---|---|---|
| S4-Q1 | S2 | Booking form: changing the date navigated the page; a stalled navigation left "Loading free times…" and two quick changes undid each other | The form asks the server for that day's free times itself |
| S4-Q2 | S3 | Team page: two fields labelled "Role"; wide role table not keyboard-scrollable (axe) | "+ Access" wording; table is a focusable region |
| S4-Q3 | S3 | Stock: "10 boxs" | Unit labels |
| S4-Q4 | S4 | Appointments on a phone: doctor colour dot overlapped "Not working this day" | Header leaves room for the dot |
| S4-Q5 | S3 | Estimate and printed bill had no way back except the browser's Back button (stuck on a tablet in full screen; also made one test flaky) | "← Back to plan" / "← Back to bill" on the print bar; 8 clean repeat runs since |

**Watch in the parallel run:** booking at the edge of a doctor's hours; printing on the clinic's printer (A4 and A5); stock counts after a cancelled bill.

## "+ New item" on the bill (ADR-016) — 8 Nov 2026
| Suite | Result |
|---|---|
| `npm test` | 306 / 306 (+4: item code suggestion always passes the code rule) |
| `npm run test:db` | 123 / 123 (+5: owner adds, audited, billable at once; same name → next code; exempt forced to 0 %; desk and manager refused; other org's branch refused) |
| `npm run test:e2e` | 79 / 79 (+2: owner adds from a no-match search, bad price caught, bill issued, item in Settings; desk sees "ask the owner", no button). axe clean on the open form |

**Defect found and fixed (S3):** after a form moved to a new page, a click within 100 ms of landing could be undone 2.5 s later by the self-healing fallback (T18), yanking the user back. `afterAction` now counts "moved on" as landed. Seen as a failure of `11-sprint2` in two full runs.

## Pilot 0 build — 17 Oct 2026
**Branch:** `pilot0` · **Result:** pass, with the open items below

### Automated (run locally, all executed)
| Suite | Tests | Pass | Notes |
|---|---|---|---|
| `npm test` (domain, incl. IST dates, FY boundary, 16-char numbering, phone, capabilities) | 78 | 78 | |
| `npm run test:db` (services on Postgres 16) | 23 | 23 | Golden path figures hand-calculated; 25 concurrent issues gapless; rollback returns a number; idempotent bill and receipt; advances; void; ledger identity; cross-org isolation; branch scoping |
| `npm run test:e2e` (Playwright, production build, Chromium) | 25 | 25 | Access sweep, roles, golden path to locked day, double-click, duplicates, a11y (axe: no serious/critical), 390px layout |
| `npm run typecheck` / `next build` | — | clean | |

### Defects
| ID | Sev | Summary | Status |
|---|---|---|---|
| Q1 | S1 | Correlated subqueries bound to the wrong `id` (Drizzle renders single-table columns unqualified): dashboard "patients owe" ignored payments; partly paid bills and advances could be over-allocated | **Fixed**, 3 regression tests |
| Q2 | S3 | Bill line "Remove" clipped at 1366px | Fixed |
| Q3 | S3 | Phones: full nav stacked above the numbers | Fixed (compact nav row) |
| Q4 | S4 | Same-day receivables not in creation order; phone unformatted in bill header; dashboard CTA wording | Fixed |
| Q5 | S3 *verify* | Twice in early full e2e runs, patient registration stayed on "Saving…" past 5 s; not reproduced in 4 later full runs or in isolation, and no waiting transaction was seen in Postgres | Watch in the parallel run; log action durations if it recurs |
| Q6 | S2 (policy) | GST defaults in `src/domain/tax.ts` (prosthetics 12%, oral care 18%) predate GST 2.0; secondary sources report 5% from 22 Sep 2025. Pilot seed uses 5%. | **Needs KS/CA** |

### UX audit status (chairside-ux-qa-audit.md)
F1 day-close write path ✔ · F2 invoice dead end ✔ · F3 duplicate dead end ✔ · F3b fields wiped ✔ (controlled) · F4 phone paste ✔ · F5 age goes stale ✔ (age + recorded date; guardian link deferred) · F6 states ✔ (loading/error/not-found/empty) · F7 search ✔ · F8 stale invoice ✔ (all dynamic) · F9 dev copy ✔ · F10 hard-coded status ✔ · F11 stopwatch ✔ removed · F12 a11y ✔ (axe clean; contrast raised) · F13 Link nav ✔ · F14 coin labels ✔.
Not done (out of Pilot 0): PIN switch, print templates, Hindi/Marathi, thermal receipts, request-reopen flow.

### Parallel-run checklist (for the clinic week)
- Daily: Chairside day totals vs the old system's report (billed, collected by mode), via the day-close tally.
- Friction log template: time · who · screen · what happened · S1–S4.
- Watch: Q5; time to bill a returning patient; whether staff reach for the old system mid-task.

## Pilot 0 · Slice 2 (owner settings) — 21 Oct 2026
**Branch:** `p0/owner-settings` from `pilot0` @ 87a8142 · **Tickets:** T14 team, T15 price list, T16 branches, T17 action timing · **Result:** pass, with Q5 still open (now better understood, below)

### Automated (run locally on Postgres 16 and Chromium, all executed)
| Suite | Tests | Pass | New in slice 2 |
|---|---|---|---|
| `npm test` (domain + run() logging) | 119 | 119 | +41: staff rules and staff.manage (14), price list rules (6), GSTIN/state codes/branch details and branch.manage (15), action timing log (6) |
| `npm run test:db` | 50 | 50 | +24: team (13: invite → redeem, existing login never reset, other-org email/branch refused, doctor record linked, owner only, new link cancels old, deactivate signs out, self and last-owner guards), price list (7: issued bill unchanged after price+rate edit, inactive item neither offered nor billable, code fixed/unique, exempt forced to 0 %, audit, access), branches (4: registration changes only later bills, wrong-state GSTIN refused, deregistering clears GSTIN, owner only) |
| `npm run test:e2e` (production build, `E2E_PORT=3200`) | 35 | 35 on a clean run | +9: `/settings*` in the anonymous sweep (4), front desk refused all settings screens (1), team invite → set password → deactivate signs out, price list item appears in and disappears from the bill builder, Kanpur marked GST-registered (wrong-state GSTIN refused first), axe on the four settings screens |
| `npm run typecheck` / `next build` | — | clean | |

E2E stability on this machine (2 CPUs, a second checkout running its own suite at the same time): 2 of 8 full runs fully green; every failure was a Q5 symptom in a step that waits for the UI after a server action, in old and new specs alike. The unchanged base (`ef24a5f`) failed 1 of 3 runs the same way, so this is not a slice 2 regression.

### Defects
| ID | Sev | Summary | Status |
|---|---|---|---|
| Q5 | S2 *(was S3 verify)* | After a server action succeeds, the follow-up client navigation or refresh sometimes never commits: the button stays on "Saving…", or the list does not update. Seen on register patient (router.push), cash paid out, branch switch and the new settings screens. T17's `[action]` lines show the action itself finishing in 1–60 ms every time; a trace shows the RSC request for the next page fired twice and neither applied. Removing `revalidatePath` or switching registration to a server-side `redirect()` did not fix it (6-run loops, 3 and 2 failures). | **Open — needs CTO**: client-side, not database or action time. Next step: reproduce outside Playwright load, then try `useActionState` + server `redirect()` across the board, or test on the current Next 15 patch |
| S2-1 | S4 | `e2e` port was hard-coded (3100), so two checkouts could not run side by side | Fixed: `E2E_PORT` |

### How to read the action log (T17)
Each server action logs one line, e.g. `[action] patient.register 15ms ok`, as a warning above 3000 ms. No arguments, results or error text are logged. Locally: `E2E_SERVER_LOG=1 npm run test:e2e`. In Vercel: function logs, filter `[action]`.

## Pilot 0 · Slice 3 (parallel-run ready) — 22 Oct 2026
**Branch:** `p0/parallel-ready` (on Slice 2) · **Result:** pass. Tickets T18–T24 cover every "before 26 Oct" row in `QA-TRIAGE-2026-10-21.md`.

### Automated (run locally on Postgres 16 and Chromium, all executed on the T24 commit)
| Suite | Tests | Pass |
|---|---|---|
| `npm test` (domain + action wrapper) | 168 | 168 |
| `npm run test:db` (services) | 63 | 63 |
| `npm run test:e2e` (production build) | 42 | 42 |
| `npm run typecheck` / `next build` | — | clean |

### Defects found while building T24
| ID | Sev | Summary | Status |
|---|---|---|---|
| S3-1 | S2 | "Record another payment" first showed ₹690 instead of ₹5,690: the page refreshes its open bills after saving, so the payment was subtracted twice | Fixed: the amount still due is fixed when the payment is sent; the golden path asserts ₹5,690 and the pre-filled box |

### Deploy note
Migration `0003_receipt_cancel` (adds three nullable columns to `receipts` and one ledger entry type) runs automatically on the next production deploy. It adds no table, so no RLS line is needed.

## Production check and Slice 2–3 QA pass — 28 Oct 2026
**Deployed:** `12bb11a` on GitHub `main`; Vercel built it and applied migration 0003 (journal entry 4) to the Mumbai database. **Live checks:** `/api/health` ok; signed-out visits redirect to sign-in; a bad invite link says it has expired or was used; responses come from `bom1`.
**Not run on production:** anything behind sign-in (QA does not hold production credentials). The signed-in pass ran on the same commit as a local production build with the demo seed, at 1366 px and 390 px, with axe on every screen.

### Defects
| ID | Sev | Summary | Status |
|---|---|---|---|
| Q24 | S2 | Inviting an email that already has a login renamed that person to whatever name was typed ("Dup Person" renamed Priya); the confirmation showed the typed name, so the owner could not tell | Fixed: the name is never changed on that path; the message names the real person and says whether a role was added or nothing changed. 2 DB tests |
| Q25 | S3 | Team and Price list scrolled sideways on a 390 px phone (144 px and 232 px); Price list's Edit/Deactivate were off-screen | Fixed: both tables stack per row below 600 px. e2e asserts no overflow and Edit in view |
| Q26 | S3 | No browser security headers in production: framing allowed, no nosniff, no referrer policy, `X-Powered-By: Next.js` | Fixed: X-Frame-Options DENY, frame-ancestors 'none', nosniff, Referrer-Policy same-origin (keeps `/setup?token` out of Referer), Permissions-Policy; powered-by off. e2e checks three routes |
| Q27 | S3 | Day close said "Matches" when only the collected amount was entered (bill count blank) | Fixed: "Collected matches; enter the old system's bill count too", not counted as a match. Unit test |
| Q28 | S4 | Bill-count box silently turns "-2" into 2 (digits-only mask) | Accepted: numeric keypad field; no change |

### Clean
Axe: no serious or critical issues on 13 screens at both widths. Desk sees plain "Only the owner can…" on every settings page. Payment amount: "1,000.555", "-100", "0", "1e3" refused with a message; "Rs.1000/-" accepted. Price list: duplicate code, bad price, short HSN refused; "500/-" accepted. Split payment pre-fills ₹3,500 after ₹1,000 of ₹4,500.

### Automated (after fixes, all executed)
169 unit · 65 database · 44 browser · typecheck and build clean.

## Sprint 1 · Pilot-ready (T25–T30) — 28 Oct 2026
**Built by:** four dev agents in parallel worktrees; integrated by the CTO (one migration `0004_sprint1`, ADR-013). **QA:** exploratory sweep on the merged build (production build, demo seed, 1366 and 390 px, owner and front desk), axe on every new screen, plus each ticket's own tests.

### Automated (final tree, all executed)
| Suite | Tests | Pass |
|---|---|---|
| `npx vitest run` | 261 | 261 |
| `npm run test:db` | 94 | 94 |
| `npm run test:e2e` | 70 | 70 |
| typecheck / `next build` | — | clean |

### Defects
| ID | Sev | Summary | Status |
|---|---|---|---|
| S1-Q1 | S2 | Paste from Excel rejected the GST treatment names the price list itself shows ("Healthcare service", "Prosthetic / implant", "Retail product"), so a list copied out of Chairside failed on every row | Fixed: those names accepted; unit test |
| S1-Q2 | S3 | Integration: three actions added in parallel used the old redirecting session check, so an expired session would bounce instead of saying "signed out" | Fixed at merge (ADR-013 rule, CLAUDE.md) |
| S1-Q3 | S4 | "Pick a branch in the sidebar" copy on 8 screens; phones have no sidebar | Fixed: "in the branch menu" |
| S1-Q4 | S4 | Scorecard e2e depended on which earlier specs had left activity | Fixed: window pinned to today |

### Checked and clean
- Paste: CRLF lines, "Rs. 1,500", "₹ 18,000", "320/-", "5%", trailing tabs, a non-breaking space, blank lines; missing price and a 7% rate refused per row; Save disabled until clean; all-or-nothing.
- Scorecard: default last 5 days; bad, reversed and >31-day ranges explained; front desk refused; stacks at 390 px.
- Past days: future, garbage and >400-day dates fall back to today; yesterday shows the banner and no create, close, cash-out or reopen controls on dashboard and day close.
- Bills "Today": subtotal matches hand figures (₹10,690 billed; UPI ₹5,000 + Cash ₹2,000 = ₹7,000).
- Cancel: the confirm button stays disabled until a reason and "Was this work done?" are given; "No" keeps the work off Unbilled. Front desk sees no "Not done: remove".
- Signed-out: crafted `next` values sign in to `/`; the expired message shows.
- Axe: no serious or critical issues on any new screen at either width; no sideways scroll at 390 px.

### Open (decisions, not defects)
- Scorecard counts only days with activity (a shut day doesn't count against the clinic). CPO to confirm.
- After a real 12-hour timeout the browser has already dropped the cookie, so a plain page load shows no "signed out" message; a form submit always does.
- GST 40% is accepted by paste as by the item form; rates still need a CA.

## Sprint 2 · "Money in, on WhatsApp" (T31–T35) — 29 Oct 2026
**Built:** UPI scan-to-pay QR on the bill and Record payment (T31); WhatsApp dues reminder on Receivables and the patient page, with a reminder log (T32); WhatsApp day summary after close (T33); amount in words, Indian numbering (T34); day-close streak on Today (T35). Migration `0005_sprint2`, ADR-014. **QA:** sweep on the production build at 1366 and 390 px, light and dark, owner and front desk; axe on every new screen; QR decoded from screenshots with OpenCV.

### Automated (final tree, all executed)
| Suite | Tests | Pass |
|---|---|---|
| `npx vitest run` | 293 | 293 |
| `npm run test:db` | 104 | 104 |
| `npm run test:e2e` | 73 | 73 |
| typecheck / `next build` | — | clean |

### Defects
| ID | Sev | Summary | Status |
|---|---|---|---|
| S2-Q1 | S3 | Receivables at 390 px: the new Follow up column squeezed the table, and the patient name scrolled off the side | Fixed: Receivables uses the phone stack layout; the tick panel wraps |
| S2-Q2 | S3 | UPI link percent-encoded the `@` in the UPI ID; some UPI apps don't decode `%40` in `pa` (*verify* on real phones) | Fixed: `pa` unencoded and re-validated; test for parameter smuggling |
| S2-Q3 | S4 | One cold-start run timed out waiting for "saved" on Settings → Branches (3 reruns green) | Test waits 15 s for the first save |

### Checked and clean
- QR decodes to `upi://pay?pa=demokanpur@okicici&pn=Demo%20Dental%20Kanpur&am=500.00&cu=INR&tn=DKNT/26-27/00001` (OpenCV, light and dark; white field kept in dark mode).
- A branch without a UPI ID shows no QR; a fully paid bill shows none.
- Reminder text: first name, branch, amount, UPI ID; never the treatment, surname or doctor. The amount is recomputed on the server; nothing due → refused. Accountant, another branch's desk and another organisation are refused.
- Pilot 0 tick blocks "Open WhatsApp" until checked; keyboard reaches the button and the tick.
- Day summary for Demo Pune matches the golden path by hand: ₹10,690 billed, ₹7,000 collected (UPI 5,000, cash 2,000), ₹100 paid out, drawer short by ₹50, "98 bills may be missing".
- Amount in words: lakh and crore, paise, zero (unit tests); "Rupees Five Hundred only" on screen.
- No sideways scroll at 390 px on the bill, patient, receivables or day-close screens.

### Not verified
- Scanning the QR with real UPI apps (GPay, PhonePe, Paytm, BHIM) and paying ₹1. KS to do this once with the clinic's real UPI ID before staff use it.
- `npm audit` reports a high-severity advisory in `zod` < 4.6.6 (memory exhaustion on oversized collections). It predates Sprint 2, and the fix is a breaking major upgrade. Logged for the CTO.

## Sprint 3 · "Front desk, done right" (T36–T41) + QA from scratch — 29 Oct 2026
**Built:** waiting room with tokens and "seen, not billed" (T36); next-visit recalls with a WhatsApp reminder (T37); edit patient details (T38); owner password reset link (T39); owner CSV export (T40); zod 4 (T41). Migration `0006_sprint3`, ADR-015.
**QA from scratch:** every screen (16 routes) as owner, Pune desk and Kanpur desk, at 1366 and 390 px, on the production build. Each screen was checked for server errors, browser console errors, sideways scroll, a single page heading and axe (WCAG 2.1 AA, serious or critical), then the full regression suite ran.

### Automated (final tree, all executed)
| Suite | Tests | Pass |
|---|---|---|
| `npx vitest run` | 302 | 302 |
| `npm run test:db` | 118 | 118 |
| `npm run test:e2e` (incl. `12-sprint3`) | 77 | 77 |
| Whole-app sweep (3 roles × 2 widths × 16 screens) | 6 | 6 |
| typecheck / `next build` / `npm audit --omit=dev` | — | clean / clean / 0 |

### Defects
None open from this pass. All 96 screen checks in the sweep came back clean: no console errors, no sideways scroll, no serious axe issues.

### Checked and clean
- Tokens 1, 2, 3 per branch per day; Kanpur counts its own; a second active visit is refused with its token; finished visits and past days can't change.
- "Seen, not billed" appears when a patient is marked Done with nothing billed, and clears when the bill is issued.
- A recall replaces the open one; overdue, due-today and this-week buckets; the WhatsApp text never names the treatment; Booked closes it.
- Patient edit audits only the changed fields; a new mobile triggers the duplicate warning; the age is re-recorded with today's date.
- Reset link: the old password keeps working until the link is used, then sessions end. A manager, yourself, a person with no password set, and another clinic are all refused.
- Export: CSV with BOM, money from paise, a formula name defused (`'=Evil…`), owner only (the desk gets 403), audited with the count only.

### Not verified
- The real 12-hour session expiry on the live site, and real UPI apps (carried over from Sprint 2).
- Dev-only `npm audit` advisories (vitest, esbuild, tinypool): not in the production bundle; logged for the CTO.

## Chairside Admin, demo clinic, website (ADR-023) — 23 Dec 2026
**Built:** operator console at `/console`; prepare-and-claim with a starter price list; 14-day trial then view-only; "Chairside Clinic Demo" builder and demo links; the public website; the nightly backup reports its result to Health.

### Automated (final tree, all executed)
| Suite | Tests | Pass |
|---|---|---|
| `npx vitest run` | 572 | 572 |
| `npm run test:db` | 255 | 255 |
| `npm run test:e2e` (specs 01–19 unchanged, plus `20-console`, `21-site`) | 121 | 121 |
| typecheck / `next build` / `npm audit --omit=dev` | — | clean / clean / 0 |

### Checked and clean
- Upgrade rehearsal: a database made by the previous release (`4c4d933`) and seeded takes migration `0021`; its clinic stays on `pilot`, counts as claimed, has no trial and isn't paused. Running the migration twice changes nothing.
- View-only is refused by the services, not only hidden on screen; export still works.
- The demo builder refuses a clinic that isn't marked as a demo; every table with an `org_id` is in its wipe list.
- Every website page at 1280 and 375 px: accessibility scan, no sideways scroll, no broken link or picture.

### Found and fixed on the way
- The first demo test left 24,000 rows behind and broke two older treatment-plan tests that look up a tooth number across all clinics. The demo test now cleans up; the older tests are untouched.
- Next.js 15.5.28 → 15.5.31 and semver, for advisories published since the last release.

### Not verified
- Anything on the live site: not deployed yet. In particular the demo build time on Vercel (local: about 5 seconds; the page allows 60).
- The backup reporting step inside GitHub Actions (its SQL was run locally).
- Legal text (terms, privacy) and GST rates in the starter list: a lawyer and a CA.

## The basics: workspace ID, real bills, plan, activity, settings as lists (ADR-024) — 28 Dec 2026
From KS's feedback and the UX audit of all 39 clinic screens (computer and phone).

| Suite (final tree, all executed) | Tests | Pass |
|---|---|---|
| `npx vitest run` | 590 | 590 |
| `npm run test:db` | 272 | 272 |
| `npm run test:e2e` | 127 | 127 |
| typecheck / `next build` / `npm audit --omit=dev` | — | clean / clean / 0 |

**Older specs changed on purpose** (the screens changed): `04`, `11`, `14` press Edit before editing a branch or bill header; `04` new wording for the GST note and "Can sign in"; `10-phone` opens the menu before measuring its links. Nothing else in them moved.

**Upgrade rehearsal.** A database from the previous release with a bill in it takes 0022 and 0023: the bill is unchanged, stays a test bill, and the clinic gets an ID. The previous release then issues the next test number on the upgraded database, so the minutes between migrate and deploy are safe.

**Not verified:** the live site (not deployed yet); a CA's view of the real bill layout.
