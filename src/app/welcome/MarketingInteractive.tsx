'use client';

import { useState } from 'react';
import Link from 'next/link';

export function ChairsideLogo({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <rect x="4" y="4" width="72" height="72" rx="18" fill="#06281E" stroke="#10B981" strokeWidth="3" />
      <path
        d="M53 23.5C48.2 19.3 41.8 17 35 17C21.7452 17 11 27.2975 11 40C11 52.7025 21.7452 63 35 63C43.2 63 50.4 59.1 54.8 53"
        stroke="#10B981"
        strokeWidth="8.5"
        strokeLinecap="round"
      />
      <path
        d="M25 35L32.5 47.5C34.1 50.1 37.3 51.2 40.3 50.2L54 45.5"
        stroke="#ECFDF5"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M58 14C58 20.2 61.8 24 68 24C61.8 24 58 27.8 58 34C58 27.8 54.2 24 48 24C54.2 24 58 20.2 58 14Z"
        fill="#FBBF24"
      />
    </svg>
  );
}

const VOICE_SCENARIOS = [
  {
    id: 'rct',
    label: 'Scenario A: Root Canal Sitting 1 + Rx Template',
    duration: '0:18s',
    transcript:
      '“Tooth 36 deep caries, RCT sitting 1 access opening done. Give standard Root Canal medicine template for 5 days, call back in 4 days.”',
    clinicalTitle: 'Tooth #36 · Root Canal Treatment (Sitting 1 of 3)',
    diagnosis: 'Coded Diagnosis: K02.1 Caries of dentine',
    badge: 'Plan stage marked: DONE → UNBILLED',
    rxHeading: 'STARRED RX TEMPLATE: ROOT CANAL (3 MEDICINES)',
    rxLines: [
      'Augmentin 625mg — 1 tablet twice daily after food × 5 days',
      'Zerodol-SP — 1 tablet twice daily after food × 3 days',
      'Pan-40 — 1 tablet morning empty stomach × 5 days',
    ],
    invoiceNo: 'PUN/26-27/00142',
    billRows: [
      {
        item: 'RCT Sitting 1 (Tooth 36 — Agreed Plan Price)',
        tax: 'SAC 9993 · Exempt 0%',
        pillClass: 'exempt',
        base: '₹2,500.00',
        gst: '₹0.00',
        total: '₹2,500.00',
      },
    ],
    footNote: 'Auto-scheduled: Come-back reminder in 4 days (closes automatically once booked)',
    grandTotal: '₹2,500.00',
  },
  {
    id: 'mixed',
    label: 'Scenario B: Mixed GST (Crown + Scaling + Retail Stock)',
    duration: '0:22s',
    transcript:
      '“Full mouth scaling done, zirconia crown cementation on tooth 24, and handed 1 Chlorhexidine mouthwash from stock. Cleaning recall in 6 months.”',
    clinicalTitle: 'Full Mouth Scaling + Tooth #24 Zirconia Crown Cementation',
    diagnosis: 'Coded Diagnosis: K03.6 Deposits on teeth · K08.1 Partial loss of teeth',
    badge: 'Recall set: Cleaning in 6 months',
    rxHeading: 'STOCK-LITE & PRESCRIPTION',
    rxLines: [
      'Chlorhexidine Mouthwash 0.2% (150ml) — 10ml twice daily × 14 days',
      'Stock movement recorded: −1 unit from Pune branch stock on bill issue',
      'Signed by Dr. Anshul Vij (Reg #A-14920) — append-only record',
    ],
    invoiceNo: 'PUN/26-27/00143',
    billRows: [
      {
        item: 'Full Mouth Scaling & Polishing',
        tax: 'SAC 9993 · Exempt 0%',
        pillClass: 'exempt',
        base: '₹1,500.00',
        gst: '₹0.00',
        total: '₹1,500.00',
      },
      {
        item: 'Zirconia Crown (#24)',
        tax: 'HSN 9021 · 12% GST',
        pillClass: 'tax12',
        base: '₹8,000.00',
        gst: '₹480 + ₹480',
        total: '₹8,960.00',
      },
      {
        item: 'Chlorhexidine Mouthwash (Retail Stock)',
        tax: 'HSN 3306 · 18% GST',
        pillClass: 'tax18',
        base: '₹150.00',
        gst: '₹13.50 + ₹13.50',
        total: '₹177.00',
      },
    ],
    footNote: 'CGST + SGST split in integer paise · 1 retail unit deducted from stock',
    grandTotal: '₹10,637.00',
  },
] as const;

export function HeroWorkbench() {
  const [activeTab, setActiveTab] = useState<'voice' | 'leakage' | 'whatsapp'>('voice');
  const [scenarioIdx, setScenarioIdx] = useState<0 | 1>(0);
  const scenario = VOICE_SCENARIOS[scenarioIdx];

  return (
    <div className="mkt-workbench" role="region" aria-label="Interactive product preview">
      <header className="mkt-wb-head">
        <div className="mkt-wb-tabs" role="tablist" aria-label="Product capabilities">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'voice'}
            className={`mkt-tab-btn${activeTab === 'voice' ? ' active' : ''}`}
            onClick={() => setActiveTab('voice')}
          >
            1. AI Hinglish Voice → Rx &amp; Bill
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'leakage'}
            className={`mkt-tab-btn${activeTab === 'leakage' ? ' active' : ''}`}
            onClick={() => setActiveTab('leakage')}
          >
            2. “Seen, Not Billed” Catcher
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'whatsapp'}
            className={`mkt-tab-btn${activeTab === 'whatsapp' ? ' active' : ''}`}
            onClick={() => setActiveTab('whatsapp')}
          >
            3. Self-Serve WhatsApp Rules
          </button>
        </div>
        <span className="mono mkt-wb-meta">Branch: Pune (PUN) · FY 26-27</span>
      </header>

      <div className="mkt-wb-body">
        {activeTab === 'voice' ? (
          <div className="mkt-wb-grid">
            <div className="mkt-voice-pane">
              <div className="mkt-badge-amber">CHAIRSIDE VOICE DICTATION · HINGLISH + ENGLISH</div>
              <p className="small" style={{ marginTop: 8, color: '#d1fae5' }}>
                Pick a 20-second doctor dictation to see how <strong>Chairside</strong> maps speech directly to your price list, tooth number, prescription template, and GST bill:
              </p>
              <div className="stack" style={{ marginTop: 12 }}>
                {VOICE_SCENARIOS.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setScenarioIdx(idx as 0 | 1)}
                    className={`mkt-scenario-btn${scenarioIdx === idx ? ' active' : ''}`}
                  >
                    <div className="mkt-scenario-top">
                      <strong>{s.label}</strong>
                      <span className="mono">{s.duration}</span>
                    </div>
                    <p className="small" style={{ margin: '6px 0 0', opacity: 0.88 }}>
                      {s.transcript}
                    </p>
                  </button>
                ))}
              </div>
              <p className="small" style={{ marginTop: 12, color: '#a7f3d0' }}>
                Audio is processed in India and deleted after transcription (DPDP). Nothing is signed until the doctor taps Sign.
              </p>
            </div>

            <div className="stack">
              <div className="card" style={{ marginBottom: 0 }}>
                <header>
                  <h2>Drafted Clinical Note &amp; Prescription</h2>
                  <span className="pill tax12">★ Auto-matched template</span>
                </header>
                <div className="body">
                  <div className="row">
                    <div>
                      <div className="eyebrow">PROCEDURE &amp; PLAN STAGE</div>
                      <strong>{scenario.clinicalTitle}</strong>
                      <p className="small muted" style={{ margin: '4px 0 8px' }}>
                        {scenario.diagnosis}
                      </p>
                      <span className="pill paid">{scenario.badge}</span>
                    </div>
                    <div>
                      <div className="eyebrow">{scenario.rxHeading}</div>
                      <ul className="plain small" style={{ margin: 0 }}>
                        {scenario.rxLines.map((line) => (
                          <li key={line} style={{ marginBottom: 4 }}>
                            • {line}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card" style={{ marginBottom: 0 }}>
                <header>
                  <h2>Front-Desk Ready Bill &amp; Exact-Amount UPI QR</h2>
                  <span className="mono muted">{scenario.invoiceNo}</span>
                </header>
                <div className="body flush">
                  <div className="tablewrap">
                    <table>
                      <thead>
                        <tr>
                          <th scope="col">Line item</th>
                          <th scope="col">GST treatment</th>
                          <th scope="col" className="num">Base</th>
                          <th scope="col" className="num">CGST + SGST</th>
                          <th scope="col" className="num">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {scenario.billRows.map((row) => (
                          <tr key={row.item}>
                            <td className="strong">{row.item}</td>
                            <td>
                              <span className={`pill ${row.pillClass}`}>{row.tax}</span>
                            </td>
                            <td className="num">{row.base}</td>
                            <td className="num">{row.gst}</td>
                            <td className="num strong">{row.total}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                <div className="mkt-bill-foot">
                  <span className="small muted">{scenario.footNote}</span>
                  <strong className="mono">Total Due: {scenario.grandTotal}</strong>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {activeTab === 'leakage' ? (
          <div>
            <div className="tiles" style={{ marginBottom: 14 }}>
              <div className="tile good">
                <div className="k">₹38,450</div>
                <div className="l">Collected today (Pune)</div>
                <div className="foot">14 bills issued · UPI + Cash matched</div>
              </div>
              <div className="tile alert">
                <div className="k">2 patients · ₹6,200</div>
                <div className="l">Seen, not billed (Caught before 9 PM)</div>
                <div className="foot">Marked Done in Waiting room / Plan, no bill yet</div>
              </div>
              <div className="tile">
                <div className="k">19 days</div>
                <div className="l">Closed in a row</div>
                <div className="foot">1-tap WhatsApp summary sent to owner at 9 PM</div>
              </div>
            </div>
            <div className="callout warn" style={{ margin: 0 }}>
              <strong>How Chairside stops leakage:</strong> Token #11 (R. Kulkarni) left Cabin 2 twelve minutes ago after{' '}
              <em>Scaling + Zirconia Crown Trial</em>, and Sitting 2 on her treatment plan was ticked Done—but no bill was issued. The front desk sees this alert before closing the day book.
            </div>
          </div>
        ) : null}

        {activeTab === 'whatsapp' ? (
          <div className="row">
            <div className="sub-form" style={{ marginBottom: 0 }}>
              <div className="eyebrow">SETTINGS → REMINDERS (ZERO SUPPORT TICKETS)</div>
              <p className="small muted" style={{ marginTop: 4 }}>
                Set 1 reminder or 5 per branch. Quiet hours (21:00–08:00) and patient STOP opt-outs are enforced automatically:
              </p>
              <ul className="plain small" style={{ margin: '10px 0 0' }}>
                <li className="mkt-rule-row">
                  <span><strong>Right after booking</strong> · Confirmation + Add-to-Calendar link</span>
                  <span className="pill paid">ON</span>
                </li>
                <li className="mkt-rule-row">
                  <span><strong>24 hours before</strong> · 2-Way Confirm / Reschedule</span>
                  <span className="pill paid">ON</span>
                </li>
                <li className="mkt-rule-row">
                  <span><strong>2 hours before</strong> · Clinic Maps pin + ₹ Due badge</span>
                  <span className="pill paid">ON</span>
                </li>
                <li className="mkt-rule-row">
                  <span><strong>Dues outstanding</strong> · Every 7 days (up to 3 times) + UPI ID</span>
                  <span className="pill paid">ON</span>
                </li>
              </ul>
            </div>

            <div className="sub-form" style={{ marginBottom: 0 }}>
              <div className="eyebrow">PRIVACY-SAFE WHATSAPP MESSAGE PREVIEW</div>
              <pre className="tpl-body preview" style={{ marginTop: 8 }}>
{`Namaste Aarti, your appointment at Dr. Vij Dental Center (Pune) is on Tue 10 Nov at 11:30 AM.

Address: FC Road, Pune
Add to calendar: https://calendar.google.com/...
Balance due from earlier visits: ₹1,800.00

Reply STOP to opt out of reminders.`}
              </pre>
              <p className="hint" style={{ marginTop: 10 }}>
                <strong>DPDP &amp; Clinical Privacy Guardrail:</strong> Treatment names (“Root canal”, “Implant”) are never put into WhatsApp messages. Start at ₹0/month with the 1-tap <em>Today’s messages</em> queue, or switch on automated WhatsApp Business API delivery.
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function LeakageCalculator() {
  const [missedPerWeek, setMissedPerWeek] = useState(3);
  const [overduePlansPerMonth, setOverduePlansPerMonth] = useState(4);
  const [noShowsRecoveredPerWeek, setNoShowsRecoveredPerWeek] = useState(2);

  const annualMissed = missedPerWeek * 800 * 50;
  const annualPlans = overduePlansPerMonth * 3500 * 12;
  const annualNoShows = noShowsRecoveredPerWeek * 1000 * 50;
  const totalAnnual = annualMissed + annualPlans + annualNoShows;
  const monthlyRecovered = Math.round(totalAnnual / 12);
  const paybackDays = Math.max(3, Math.round((10000 / totalAnnual) * 300));

  return (
    <div className="mkt-calc-grid">
      <div className="card" style={{ marginBottom: 0 }}>
        <header>
          <h2>Audit your clinic’s silent leakage in 30 seconds</h2>
          <span className="note">Adjust the sliders for one branch</span>
        </header>
        <div className="body stack">
          <div className="field">
            <label htmlFor="calc-missed">
              1. Walk-in procedures, X-rays or consumables done but missed at the billing desk per week:{' '}
              <strong className="mono">{missedPerWeek} / week (@ ₹800 avg)</strong>
            </label>
            <input
              id="calc-missed"
              type="range"
              min={1}
              max={15}
              value={missedPerWeek}
              onChange={(e) => setMissedPerWeek(Number(e.target.value))}
            />
          </div>

          <div className="field">
            <label htmlFor="calc-plans">
              2. Multi-sitting plans (RCT, Crown, Aligners, Implants) where a stage balance goes unchased per month:{' '}
              <strong className="mono">{overduePlansPerMonth} cases / month (@ ₹3,500 avg)</strong>
            </label>
            <input
              id="calc-plans"
              type="range"
              min={1}
              max={20}
              value={overduePlansPerMonth}
              onChange={(e) => setOverduePlansPerMonth(Number(e.target.value))}
            />
          </div>

          <div className="field">
            <label htmlFor="calc-noshows">
              3. Empty chair slots saved per week by WhatsApp confirmations &amp; come-back recalls:{' '}
              <strong className="mono">{noShowsRecoveredPerWeek} slots / week (@ ₹1,000 avg)</strong>
            </label>
            <input
              id="calc-noshows"
              type="range"
              min={0}
              max={12}
              value={noShowsRecoveredPerWeek}
              onChange={(e) => setNoShowsRecoveredPerWeek(Number(e.target.value))}
            />
          </div>
        </div>
      </div>

      <div className="mkt-roi-card">
        <div className="mkt-badge-amber">PAYBACK IN {paybackDays} CLINIC DAYS</div>
        <div className="mkt-roi-amount">₹{totalAnnual.toLocaleString('en-IN')} / year</div>
        <p className="small" style={{ marginTop: 4, color: '#d1fae5' }}>
          ≈ ₹{monthlyRecovered.toLocaleString('en-IN')} per month put back into your clinic’s day book.
        </p>

        <dl className="kv mkt-roi-kv">
          <dt>Unbilled walk-ins caught</dt>
          <dd>₹{annualMissed.toLocaleString('en-IN')}/yr</dd>
          <dt>Multi-stage plan balances collected</dt>
          <dd>₹{annualPlans.toLocaleString('en-IN')}/yr</dd>
          <dt>Chair slots recovered via WhatsApp</dt>
          <dd>₹{annualNoShows.toLocaleString('en-IN')}/yr</dd>
          <dt>Chairside Starter plan</dt>
          <dd className="strong">₹10,000/yr</dd>
        </dl>

        <div className="actions" style={{ marginTop: 18, borderTopColor: 'rgba(255,255,255,0.18)' }}>
          <Link className="mkt-btn-gold" href="/signup">
            Set up your clinic in 15 mins →
          </Link>
        </div>
      </div>
    </div>
  );
}
