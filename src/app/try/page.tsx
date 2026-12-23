import type { Metadata } from 'next';
import { openDemoLinkAction } from '@/app/actions/public';
import { getContext } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Chairside demo', robots: { index: false, follow: false } };

export default async function TryPage({ searchParams }: { searchParams: Promise<{ token?: string; gone?: string }> }) {
  const { token = '', gone } = await searchParams;
  const signedIn = await getContext();
  return (
    <main className="login-wrap" id="main">
      <div className="login-card">
        <div className="brand"><span className="brand-mark" aria-hidden="true">C</span><span className="brand-name">Chairside</span></div>
        {token && !gone ? (
          <>
            <h1>Try the sample clinic</h1>
            <p>A dental clinic with two branches and three months of patients, bills and payments. All of it is made up, so press anything you like.</p>
            <form action={openDemoLinkAction}>
              <input type="hidden" name="token" value={token} />
              <button className="primary" type="submit">Open the sample clinic</button>
            </form>
            {signedIn ? <p className="hint">You’re signed in as {signedIn.userName}. Opening the sample signs you out of that clinic in this browser.</p> : null}
          </>
        ) : (
          <>
            <h1>This demo link has ended</h1>
            <p>Ask the person who sent it for a new one, or ask us to show you around.</p>
            <a className="primary-link" href="/demo">Book a demo</a>
          </>
        )}
      </div>
    </main>
  );
}
