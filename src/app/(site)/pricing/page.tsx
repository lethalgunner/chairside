import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE } from '@/content/site';

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
export const metadata: Metadata = { title: 'Price', description: `${inr(SITE.pricePerBranchYear)} a year for a branch, with every doctor and staff member included.`, alternates: { canonical: '/pricing' } };

export default function Pricing() {
  return (
    <>
      <section className="s-hero page"><div className="s-wrap"><h1>One price for the whole branch</h1><p className="s-lead">Add every doctor, visiting specialist and receptionist you have. It costs the same.</p></div></section>
      <section className="s-sec">
        <div className="s-wrap">
          <div className="s-prices" style={{ marginTop: 0 }}>
            <div className="s-price now">
              <span className="s-tag">Early access, open now</span>
              <h3>Chairside</h3>
              <p className="amt">{inr(SITE.pricePerBranchYear)}</p>
              <p className="per">a year for each branch, plus GST where it applies</p>
              <ul>
                <li>Everything on the <Link className="s-text" href="/features">What it does</Link> page</li>
                <li>As many doctors, staff and patients as you like</li>
                <li>Help setting up, and bringing your price list and patients</li>
                <li>Updates as we make them</li>
                <li>{SITE.trialDays} days free first, with no card</li>
              </ul>
              <Link className="s-btn dark" href="/demo">Book a demo</Link>
            </div>
            <div className="s-price">
              <span className="s-tag later">Planned, not on sale yet</span>
              <h3>Chairside on WhatsApp</h3>
              <p className="amt">{inr(SITE.whatsappPricePerBranchYear)}</p>
              <p className="per">a year for each branch, expected price, plus GST where it applies</p>
              <ul>
                <li>Everything in Chairside</li>
                <li>Patients confirm, move or cancel visits by replying</li>
                <li>The owner approves discounts and reads the day’s summary in WhatsApp</li>
                <li>Balances paid by UPI inside the chat</li>
              </ul>
              <p className="per" style={{ margin: 0 }}>We’re building this with our first clinics. The details and the price may change.</p>
            </div>
          </div>
        </div>
      </section>
      <section className="s-sec tint">
        <div className="s-wrap">
          <h2>About paying</h2>
          <div className="s-faq">
            <details><summary>What happens after the {SITE.trialDays} days?</summary><p>If you carry on, you pay for the year. If you don’t, your clinic becomes view-only: you can still open every patient and bill, and download all of it. We don’t delete anything because a trial ended.</p></details>
            <details><summary>I have three branches. Is there a better price?</summary><p>It’s the same for each branch today. For more than three, talk to us.</p></details>
            <details><summary>Are there other charges?</summary><p>We take no cut of your payments. WhatsApp messages go from your own phone, so WhatsApp doesn’t charge you for them either.</p></details>
          </div>
        </div>
      </section>
    </>
  );
}
