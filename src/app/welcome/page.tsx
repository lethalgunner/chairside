import type { Metadata } from 'next';
import Link from 'next/link';
import { ChairsideLogo, HeroWorkbench, LeakageCalculator } from './MarketingInteractive';

export const metadata: Metadata = {
  title: 'Chairside — Self-Serve AI-First Dental Clinic Platform',
  description:
    'Run your dental clinic on voice and WhatsApp. Set up in 15 minutes. Every patient cared for, every rupee accounted for.',
};

export default function WelcomeMarketingPage() {
  return (
    <div className="mkt-shell">
      <a className="skip-link" href="#mkt-main">
        Skip to content
      </a>

      {/* Vibrant Obsidian-Emerald Hero + Header */}
      <div className="mkt-hero-stage">
        <header className="mkt-header">
          <div className="mkt-container mkt-nav-row">
            <Link href="/welcome" className="mkt-brand-link">
              <ChairsideLogo size={38} />
              <span className="mkt-wordmark">
                Chair<span>side</span>
              </span>
              <span className="mkt-dot-gold" aria-hidden="true" />
            </Link>

            <nav className="mkt-links" aria-label="Marketing navigation">
              <a href="#workbench">Voice &amp; AI Workbench</a>
              <a href="#why-switch">Zero Leakage</a>
              <a href="#leakage">ROI Calculator</a>
              <a href="#self-serve">15-Min Setup</a>
              <Link href="/pricing">Pricing</Link>
            </nav>

            <div className="page-actions">
              <Link className="mkt-btn-ghost" href="/login">
                Sign in
              </Link>
              <Link className="mkt-btn-mint" href="/signup">
                Set up your clinic in 15 mins →
              </Link>
            </div>
          </div>
        </header>

        <section className="mkt-container mkt-hero">
          <div className="mkt-hero-pill">
            <span className="mkt-dot-gold" aria-hidden="true" />
            <span>SELF-SERVE AI-FIRST DENTAL PLATFORM · BUILT FOR INDIA</span>
          </div>

          <h1 className="mkt-h1">
            Run your clinic on <span className="mkt-grad-text">voice &amp; WhatsApp.</span>
            <br />
            Every rupee accounted for.
          </h1>

          <p className="mkt-lead">
            Set up your clinic yourself in 15 minutes. Paste your Excel price list, speak visit notes and prescriptions
            in Hinglish, automate WhatsApp reminders on your own rules, and close your 9 PM day book with zero silent
            revenue leakage.
          </p>

          <div className="page-actions" style={{ marginTop: 26, gap: 12 }}>
            <Link className="mkt-btn-gold" href="/signup">
              Start Free 15-Minute Clinic Setup →
            </Link>
            <a className="mkt-btn-ghost" href="#leakage">
              Calculate Your Clinic’s Leakage (₹)
            </a>
          </div>

          <ul className="mkt-pill-strip plain small">
            <li className="mkt-chip-mint">✓ First bill in under 15 mins</li>
            <li className="mkt-chip-amber">✓ Direct UPI QR (0% gateway cut)</li>
            <li className="mkt-chip-teal">✓ Mixed Exempt + GST Billing</li>
            <li className="mkt-chip-coral">✓ Catches “Seen, Not Billed”</li>
          </ul>

          <div id="workbench" style={{ marginTop: 32 }}>
            <HeroWorkbench />
          </div>
        </section>
      </div>

      <main id="mkt-main" className="mkt-main">
        {/* Why Clinics Switch */}
        <section id="why-switch" className="mkt-section mkt-container">
          <div className="eyebrow">WHY INDIAN DENTAL PRACTICES SWITCH TO CHAIRSIDE</div>
          <h2 className="mkt-h2">A clinic’s clinical record and its cash book are the same record.</h2>
          <p className="mkt-sub">
            Legacy software treats appointments and EMR as one world and billing as an afterthought. That gap is where
            practices quietly lose ₹30,000–₹1,50,000 every month.
          </p>

          <div className="mkt-feature-grid" style={{ marginTop: 22 }}>
            <div className="card mkt-bento-mint" style={{ marginBottom: 0 }}>
              <header>
                <h2>1. AI Hinglish Voice → Note, Rx &amp; Bill</h2>
                <span className="pill tax12">Zero typing</span>
              </header>
              <div className="body">
                <p className="small muted" style={{ margin: 0 }}>
                  Doctors don’t want to type between patients. Speak a 20-second summary in Hindi-English; Chairside
                  drafts the coded finding, stars the matching 3-medicine treatment template (e.g. Root Canal), ticks
                  the treatment plan sitting done, and queues the bill at the agreed price.
                </p>
              </div>
            </div>

            <div className="card mkt-bento-coral" style={{ marginBottom: 0 }}>
              <header>
                <h2>2. “Seen, Not Billed” &amp; Plan Tracker</h2>
                <span className="pill due">Stops leakage</span>
              </header>
              <div className="body">
                <p className="small muted" style={{ margin: 0 }}>
                  Every patient marked <em>Done</em> in the Waiting Room or on a multi-sitting Treatment Plan shows on
                  the front desk’s <strong>Seen, not billed</strong> list until invoiced or marked with an owner-approved
                  reason. The Patient Work Card tracks Planned · Done not billed · Billed · Paid · Due in real time.
                </p>
              </div>
            </div>

            <div className="card mkt-bento-amber" style={{ marginBottom: 0 }}>
              <header>
                <h2>3. CA-Grade Books &amp; 9 PM Day Close</h2>
                <span className="pill tax18">Integer Paise</span>
              </header>
              <div className="body">
                <p className="small muted" style={{ margin: 0 }}>
                  Mix exempt healthcare (SAC 9993, 0%), taxable crowns/aligners, and retail stock on a single gapless
                  financial-year invoice. Count cash denominations at 9 PM, lock the day book, and send a 1-tap
                  WhatsApp collection &amp; appointment brief to the owner.
                </p>
              </div>
            </div>

            <div className="card mkt-bento-mint" style={{ marginBottom: 0 }}>
              <header>
                <h2>4. WhatsApp Rules on Your Terms</h2>
                <span className="pill paid">₹0 Day-1 Mode</span>
              </header>
              <div className="body">
                <p className="small muted" style={{ margin: 0 }}>
                  Want 1 reminder an hour before, or 5 reminders across 3 days? Configure rules and wording per branch
                  in Settings—no support ticket needed. Start at ₹0/month with the 1-tap <em>Today’s messages</em>{' '}
                  queue from your clinic’s number, or upgrade to automated 2-way WhatsApp Business API confirmations.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Revenue Leakage Calculator */}
        <section id="leakage" className="mkt-section mkt-band">
          <div className="mkt-container">
            <div className="eyebrow">30-SECOND REVENUE LEAKAGE AUDIT</div>
            <h2 className="mkt-h2">How much revenue leaks between your dental chair and your front desk?</h2>
            <p className="mkt-sub" style={{ marginBottom: 20 }}>
              Before you spend a rupee, slide below to see how fast Chairside pays for itself:
            </p>
            <LeakageCalculator />
          </div>
        </section>

        {/* 15-Minute Self-Serve Onboarding Walkthrough */}
        <section id="self-serve" className="mkt-section mkt-container">
          <div className="eyebrow">100% SELF-SERVE ONBOARDING · SWITCH IN A DAY</div>
          <h2 className="mkt-h2">Set up your clinic yourself in under 15 minutes.</h2>
          <p className="mkt-sub">
            What makes legacy dental software expensive isn’t the code—it’s weeks of assisted setup. Chairside sets
            itself up in four guided steps:
          </p>

          <div className="tiles" style={{ marginTop: 20 }}>
            <div className="tile">
              <div className="eyebrow">STEP 1 · MIN 0–3</div>
              <div className="k" style={{ fontSize: 17 }}>Clinic, Branch &amp; UPI QR</div>
              <div className="foot">
                Create your clinic, add your branch GSTIN (or unregistered), and set your UPI ID for exact-amount
                scan-to-pay QR codes on every bill.
              </div>
            </div>

            <div className="tile">
              <div className="eyebrow">STEP 2 · MIN 3–7</div>
              <div className="k" style={{ fontSize: 17 }}>Paste Prices from Excel</div>
              <div className="foot">
                Copy-paste your treatment price list from Excel with per-treatment duration and recall days—or load
                our Indian Dental Starter Catalogue.
              </div>
            </div>

            <div className="tile">
              <div className="eyebrow">STEP 3 · MIN 7–11</div>
              <div className="k" style={{ fontSize: 17 }}>Doctors, Rx &amp; Reminders</div>
              <div className="foot">
                Tap “Add me as a doctor”, add your registration number, grab your private Google/iPhone calendar feed,
                and turn on suggested WhatsApp reminders.
              </div>
            </div>

            <div className="tile">
              <div className="eyebrow">STEP 4 · MIN 11–15</div>
              <div className="k" style={{ fontSize: 17 }}>Import or Parallel Run</div>
              <div className="foot">
                Dry-run import patients and upcoming appointments from Practo/Clinicea CSVs, or run in Parallel-Run
                Test Mode until your CA signs off.
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Summary Preview */}
        <section className="mkt-section mkt-band">
          <div className="mkt-container">
            <div className="eyebrow">SIMPLE ANNUAL PRICING · EVERY DOCTOR INCLUDED</div>
            <h2 className="mkt-h2">Built to pay for itself in your first two weeks.</h2>
            <p className="mkt-sub">
              No per-doctor seat tax. No cut on your UPI collections. Start on a 14-day Parallel-Run trial and upgrade
              as you grow.
            </p>

            <div className="mkt-pricing-grid" style={{ marginTop: 22 }}>
              <div className="card" style={{ marginBottom: 0 }}>
                <header>
                  <h2>Starter</h2>
                  <span className="pill exempt">Solo &amp; 1-Branch</span>
                </header>
                <div className="body">
                  <div className="big-amount">
                    ₹10,000 <span className="small muted">/ branch / year (+GST)</span>
                  </div>
                  <p className="small muted">
                    Complete front desk, clinical prescriptions, treatment plans, mixed-GST books, and ₹0 WhatsApp
                    queue.
                  </p>
                  <ul className="plain small" style={{ margin: '12px 0 16px' }}>
                    <li>✓ Unlimited doctors, visiting doctors &amp; staff logins</li>
                    <li>✓ Appointments, Waiting room tokens &amp; “Seen, not billed”</li>
                    <li>✓ Treatment plans, printed estimates &amp; patient work card</li>
                    <li>✓ Prescriptions with treatment templates &amp; allergy banner</li>
                    <li>✓ Mixed exempt + GST billing, split payments &amp; UPI QR</li>
                    <li>✓ 9 PM Day close, denomination count &amp; owner WhatsApp brief</li>
                    <li>✓ Configurable reminder rules + Today’s messages queue</li>
                    <li>✓ Excel price paste &amp; CSV patient/appointment import</li>
                  </ul>
                  <Link className="secondary-btn" href="/signup" style={{ display: 'inline-block' }}>
                    Start Starter Trial →
                  </Link>
                </div>
              </div>

              <div className="mkt-dark-tier">
                <div className="mkt-dark-tier-head">
                  <h2>Clinic AI</h2>
                  <span className="mkt-badge-amber">MOST POPULAR</span>
                </div>
                <div className="mkt-roi-amount" style={{ fontSize: '2rem', marginTop: 8 }}>
                  ₹24,000 <span className="small" style={{ color: '#a7f3d0', fontWeight: 500 }}>/ branch / yr (+GST)</span>
                </div>
                <p className="small" style={{ color: '#d1fae5', margin: '8px 0 12px' }}>
                  For multi-chair clinics adding AI Hinglish voice dictation, 2-way WhatsApp automation, and payouts.
                </p>
                <ul className="plain small" style={{ margin: '0 0 18px', color: '#ecfdf5' }}>
                  <li><strong>✓ Everything in Starter, plus:</strong></li>
                  <li>✓ <strong>AI Hinglish Voice Scribe</strong> (speaks note + Rx + bill stage)</li>
                  <li>✓ <strong>2-Way Automated WhatsApp API</strong> (Confirm / Reschedule inbox)</li>
                  <li>✓ <strong>Associate Doctor Payouts</strong> net of lab cost</li>
                  <li>✓ Stock-Lite for medicines &amp; supplies + 60-day expiry alerts</li>
                  <li>✓ Role-capped discounts &amp; doctor leave reschedule queue</li>
                  <li>✓ CA GST working papers &amp; Tally export pack</li>
                </ul>
                <Link className="mkt-btn-gold" href="/signup" style={{ display: 'inline-block' }}>
                  Start Clinic AI Trial →
                </Link>
              </div>

              <div className="card" style={{ marginBottom: 0 }}>
                <header>
                  <h2>Chain</h2>
                  <span className="pill tax18">2–10 Branches</span>
                </header>
                <div className="body">
                  <div className="big-amount">
                    ₹42,000 <span className="small muted">/ up to 2 branches / yr</span>
                  </div>
                  <p className="small muted">
                    For multi-branch dental &amp; aesthetics groups needing central control and cross-branch doctor P&amp;L.
                  </p>
                  <ul className="plain small" style={{ margin: '12px 0 16px' }}>
                    <li><strong>✓ Everything in Clinic AI, plus:</strong></li>
                    <li>✓ Consolidated All-Branches Owner Dashboard &amp; P&amp;L</li>
                    <li>✓ Floating/visiting doctor production across branches</li>
                    <li>✓ Per-branch GSTIN &amp; independent FY invoice series</li>
                    <li>✓ Central price list &amp; multi-specialty module support</li>
                    <li>✓ Priority migration dry-run from legacy PMS</li>
                  </ul>
                  <Link className="secondary-btn" href="/signup" style={{ display: 'inline-block' }}>
                    Start Chain Trial →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="mkt-footer">
        <div className="mkt-container mkt-nav-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ChairsideLogo size={28} />
            <strong>Chairside</strong>{' '}
            <span className="small muted">
              · Hosted in India (Mumbai) · Integer-paise ledger · DPDP privacy guardrails built in.
            </span>
          </div>
          <div className="page-actions small">
            <Link className="link" href="/pricing">
              Pricing &amp; FAQ
            </Link>
            <Link className="link" href="/signup">
              Set up your clinic
            </Link>
            <Link className="link" href="/login">
              Staff sign in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
