import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Your data', description: 'Where your clinic’s data is kept, who can see it, and what we haven’t done yet.', alternates: { canonical: '/security' } };

export default function Security() {
  return (
    <>
      <section className="s-hero page"><div className="s-wrap"><h1>Your patients trust you. Here’s how we help you keep it.</h1><p className="s-lead">What we do today, in plain words, and what we haven’t done yet.</p></div></section>
      <section className="s-sec">
        <div className="s-wrap">
          <div className="s-split" style={{ marginTop: 0, alignItems: 'start' }}>
            <h2>What we do</h2>
            <ul className="s-list">
              <li><strong>Your data stays in India</strong><span>Your clinic’s records are stored in Mumbai.</span></li>
              <li><strong>People see only their part</strong><span>The front desk can’t open the owner’s settings. The accountant can’t open patients. You choose who has which role.</span></li>
              <li><strong>Everything has a name on it</strong><span>Each bill, payment, cancellation and change of access records who did it and when.</span></li>
              <li><strong>Bills are never edited</strong><span>A wrong bill is cancelled with a reason, and keeps its number. Nobody can quietly change last month.</span></li>
              <li><strong>Passwords can’t be read</strong><span>Not by your staff, and not by us. Five wrong tries lock the login for 15 minutes.</span></li>
              <li><strong>Treatments stay out of WhatsApp</strong><span>Our messages never name a treatment or a reason for the visit.</span></li>
              <li><strong>You can leave with everything</strong><span>The owner can download patients, bills and payments at any time, even after a trial ends.</span></li>
            </ul>
          </div>
        </div>
      </section>
      <section className="s-sec tint">
        <div className="s-wrap">
          <div className="s-split" style={{ marginTop: 0, alignItems: 'start' }}>
            <h2>What we haven’t done yet</h2>
            <ul className="s-list">
              <li><strong>No outside security test</strong><span>We’ll have one done before Chairside is open to everyone.</span></li>
              <li><strong>No certificates</strong><span>We don’t hold ISO 27001 or similar, and won’t hint that we do.</span></li>
              <li><strong>Not joined to ABDM</strong><span>Chairside doesn’t create or link ABHA records.</span></li>
            </ul>
          </div>
        </div>
      </section>
      <section className="s-sec s-last"><div className="s-wrap"><h2>Something you want to ask?</h2><div className="s-cta"><Link className="s-btn dark" href="/demo">Talk to us</Link><Link className="s-text" href="/privacy">Read the privacy notice</Link></div></div></section>
    </>
  );
}
