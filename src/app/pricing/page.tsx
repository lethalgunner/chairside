import type { Metadata } from 'next';
import Link from 'next/link';
import { ChairsideLogo, LeakageCalculator } from '../welcome/MarketingInteractive';

export const metadata: Metadata = {
  title: 'Pricing — Chairside Self-Serve AI-First Dental Platform',
  description:
    'Transparent annual pricing for Indian dental clinics and multi-branch chains. Every doctor included, zero cut on UPI collections.',
};

export default function PricingPage() {
  return (
    <div className="mkt-shell">
      <a className="skip-link" href="#pricing-main">
        Skip to content
      </a>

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
              <Link href="/welcome">Overview</Link>
              <Link href="/welcome#workbench">AI Workbench</Link>
              <a href="#roi-calculator">ROI Calculator</a>
              <a href="#faq">FAQ</a>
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

        <section className="mkt-container mkt-hero" style={{ paddingBottom: 36 }}>
          <div className="mkt-hero-pill">
            <span className="mkt-dot-gold" aria-hidden="true" />
            <span>TRANSPARENT ANNUAL PRICING · NO PER-DOCTOR SEAT FEES</span>
          </div>
          <h1 className="mkt-h1">
            Every doctor is included.{' '}
            <span className="mkt-grad-text">The UPI ID on the bill is yours.</span>
          </h1>
          <p className="mkt-lead">
            Start with a 14-day Parallel-Run Free Trial alongside your existing software. Set up your clinic yourself in
            15 minutes, test every calculation against your CA’s numbers, and upgrade only when your team is ready.
          </p>
        </section>
      </div>

      <main id="pricing-main" className="mkt-main">
        <section className="mkt-section mkt-container">
          <div className="mkt-pricing-grid">
            <div className="card" style={{ marginBottom: 0 }}>
              <header>
                <h2>Starter</h2>
                <span className="pill exempt">Land · Solo &amp; 1-Branch</span>
              </header>
              <div className="body">
                <div className="big-amount">
                  ₹10,000 <span className="small muted">/ branch / year (+18% GST)</span>
                </div>
                <p className="small muted">
                  Everything a single-branch dental clinic needs to replace legacy software, eliminate unbilled work,
                  and close the day book at 9 PM.
                </p>
                <ul className="plain small" style={{ margin: '14px 0 18px' }}>
                  <li>✓ Unlimited resident &amp; visiting doctors + staff logins</li>
                  <li>✓ Time-slot appointments with double-booking lock &amp; doctor leave</li>
                  <li>✓ Waiting room tokens &amp; “Seen, not billed” leakage alert</li>
                  <li>✓ Multi-sitting treatment plans, printed estimates &amp; patient work card</li>
                  <li>✓ Prescriptions with treatment templates, dose presets &amp; allergy banner</li>
                  <li>✓ Mixed exempt + GST billing, split payments (Cash + UPI) &amp; dynamic QR</li>
                  <li>✓ 9 PM Day close denomination count &amp; owner WhatsApp daily brief</li>
                  <li>✓ Configurable reminder rules + ₹0 Today’s messages queue</li>
                  <li>✓ Excel price list paste &amp; CSV patient/appointment dry-run import</li>
                </ul>
                <Link className="secondary-btn" href="/signup" style={{ display: 'inline-block' }}>
                  Start 14-Day Starter Trial →
                </Link>
              </div>
            </div>

            <div className="mkt-dark-tier">
              <div className="mkt-dark-tier-head">
                <h2>Clinic AI</h2>
                <span className="mkt-badge-amber">MOST POPULAR</span>
              </div>
              <div className="mkt-roi-amount" style={{ fontSize: '2rem', marginTop: 8 }}>
                ₹24,000 <span className="small" style={{ color: '#a7f3d0', fontWeight: 500 }}>/ branch / yr (+18% GST)</span>
              </div>
              <p className="small" style={{ color: '#d1fae5', margin: '8px 0 12px' }}>
                Built for busy multi-chair practices that want AI Hinglish voice dictation, automated 2-way WhatsApp
                confirmations, stock control, and associate doctor payouts.
              </p>
              <ul className="plain small" style={{ margin: '0 0 18px', color: '#ecfdf5' }}>
                <li><strong>✓ Everything in Starter, plus:</strong></li>
                <li>✓ <strong>AI Hinglish Voice Scribe</strong> (dictate findings, Rx &amp; billable sitting)</li>
                <li>✓ <strong>Automated 2-Way WhatsApp Business API</strong> (Confirm / Reschedule / Cancel)</li>
                <li>✓ <strong>Associate Doctor Payouts</strong> net of lab cost with statements</li>
                <li>✓ Stock-Lite for medicines &amp; clinic supplies + 60-day expiry alerts</li>
                <li>✓ Role-capped discounts with owner approval</li>
                <li>✓ CA-ready GST working papers &amp; Tally export pack</li>
              </ul>
              <Link className="mkt-btn-gold" href="/signup" style={{ display: 'inline-block' }}>
                Start 14-Day Clinic AI Trial →
              </Link>
            </div>

            <div className="card" style={{ marginBottom: 0 }}>
              <header>
                <h2>Chain</h2>
                <span className="pill tax18">2–10 Branches</span>
              </header>
              <div className="body">
                <div className="big-amount">
                  ₹42,000 <span className="small muted">/ up to 2 branches / yr (+18% GST)</span>
                </div>
                <p className="small muted">
                  For growing dental and aesthetics chains that need consolidated multi-branch P&amp;L, visiting doctor
                  production across locations, and central governance.
                </p>
                <ul className="plain small" style={{ margin: '14px 0 18px' }}>
                  <li><strong>✓ Everything in Clinic AI, plus:</strong></li>
                  <li>✓ All-Branches Consolidated Dashboard &amp; Branch P&amp;L</li>
                  <li>✓ Visiting doctor production tracked across multiple branches</li>
                  <li>✓ Per-branch GSTIN (or unregistered) &amp; gapless FY invoice series</li>
                  <li>✓ Central price catalogue &amp; inter-branch stock visibility</li>
                  <li>✓ Additional branches at ₹14,000 / branch / year</li>
                  <li>✓ Priority migration dry-run from Practo Ray / Clinicea / MocDoc</li>
                </ul>
                <Link className="secondary-btn" href="/signup" style={{ display: 'inline-block' }}>
                  Start Multi-Branch Trial →
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="roi-calculator" className="mkt-section mkt-band">
          <div className="mkt-container">
            <div className="eyebrow">PAYBACK CALCULATOR</div>
            <h2 className="mkt-h2">Compare the ₹10,000 subscription against your monthly leakage.</h2>
            <p className="mkt-sub" style={{ marginBottom: 18 }}>
              A single unbilled crown or four unchased RCT sittings a year costs more than an entire annual subscription:
            </p>
            <LeakageCalculator />
          </div>
        </section>

        <section id="faq" className="mkt-section mkt-container">
          <div className="eyebrow">FREQUENTLY ASKED QUESTIONS</div>
          <h2 className="mkt-h2">Plain answers on money, WhatsApp, and switching.</h2>

          <div className="mkt-feature-grid" style={{ marginTop: 18 }}>
            <div className="card" style={{ marginBottom: 0 }}>
              <header>
                <h2>Do you take a percentage cut on UPI QR payments?</h2>
              </header>
              <div className="body small muted">
                Never. You enter your own branch UPI ID in Settings → Branches. The dynamic QR code on each bill sends
                the exact amount straight to your clinic’s bank account with zero gateway commission.
              </div>
            </div>

            <div className="card" style={{ marginBottom: 0 }}>
              <header>
                <h2>How do WhatsApp message charges work?</h2>
              </header>
              <div className="body small muted">
                Every clinic can use <strong>Mode 1 (Today’s messages queue) at ₹0/month</strong>—your reminder rules
                build the daily queue and your desk taps Send from the clinic’s own WhatsApp. On Clinic AI &amp; Chain,
                automated 2-way WhatsApp Business API messages run on a transparent pass-through prepaid wallet (~₹850–1,050/year for a typical clinic) with a built-in spend cap.
              </div>
            </div>

            <div className="card" style={{ marginBottom: 0 }}>
              <header>
                <h2>Can we test Chairside without disrupting our CA’s books?</h2>
              </header>
              <div className="body small muted">
                Yes. Flip on <strong>Parallel-Run Mode</strong> in Settings → Clinic. Bills use a separate test series
                (<code>PUNT/26-27/00001</code>) and Day Close compares your old software’s daily totals against
                Chairside until your CA signs off on cutover.
              </div>
            </div>

            <div className="card" style={{ marginBottom: 0 }}>
              <header>
                <h2>Can we import our patients and price list ourselves?</h2>
              </header>
              <div className="body small muted">
                Yes. Paste your price list straight from Excel in Settings → Price list, and import patients and
                upcoming appointments in Settings → Bring your data. Every import runs a full dry-run check first—if any
                row has a problem, nothing is written until you fix it.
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
            <span className="small muted">· Every patient cared for. Every rupee accounted for.</span>
          </div>
          <div className="page-actions small">
            <Link className="link" href="/welcome">
              Home
            </Link>
            <Link className="link" href="/signup">
              Set up your clinic
            </Link>
            <Link className="link" href="/login">
              Sign in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
