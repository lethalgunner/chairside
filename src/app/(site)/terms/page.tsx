import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE } from '@/content/site';

export const metadata: Metadata = { title: 'Terms', alternates: { canonical: '/terms' } };

// ⚖️ A lawyer must read this before the first clinic outside the family. When it changes, bump TERMS_VERSION in console/claims.ts.
export default function Terms() {
  return (
    <div className="s-wrap"><div className="s-prose">
      <h1 style={{ fontSize: 40 }}>Terms</h1>
      <p>For early access. Last updated {SITE.updated}.{SITE.legalName ? ` “We” means ${SITE.legalName}.` : ''} They’re short on purpose. If something isn’t clear, ask before you agree.</p>
      <h2>What you get</h2>
      <p>Your clinic can use Chairside for the plan and time you’ve agreed with us. The first {SITE.trialDays} days are free. After that, if you don’t pay, your clinic becomes view-only and nothing is deleted.</p>
      <h2>Early access means early</h2>
      <p>Chairside is new. Keep your current software going until you’re sure. Bills made in Chairside are marked as test bills until you switch to real ones in Settings. Have your CA check a printed bill first. Don’t give test bills to patients.</p>
      <h2>Your data is yours</h2>
      <p>You own everything your clinic puts in. We store it and use it only to run Chairside for you. You can download it at any time. How we handle it is in the <Link className="s-text" href="/privacy">privacy notice</Link>.</p>
      <h2>What we need from you</h2>
      <ul>
        <li>Each person uses their own login. Turn off the login of anyone who leaves.</li>
        <li>You have your patients’ agreement to keep their details and to message them.</li>
        <li>You check your prices, GST and bills. Chairside does the arithmetic; it doesn’t give tax advice.</li>
        <li>Doctors decide on treatment and medicines. Chairside stores what they choose and gives no medical advice.</li>
      </ul>
      <h2>If it stops working</h2>
      <p>We’ll fix problems as fast as we can, but we can’t promise Chairside will never be down. If we cause you a loss, the most we owe you is what you paid us in the last twelve months, unless the law says otherwise.</p>
      <h2>Ending it</h2>
      <p>You can stop whenever you like. We may stop providing Chairside with fair notice, and you’ll be able to download your data throughout.</p>
      <h2>Law</h2>
      <p>Indian law applies.</p>
    </div></div>
  );
}
