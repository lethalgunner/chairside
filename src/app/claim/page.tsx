import type { Metadata } from 'next';
import Link from 'next/link';
import { claimAction } from '@/app/actions/public';
import PublicForm from '@/components/PublicForm';
import { describeClaim } from '@/console/claims';
import { TRIAL_DAYS } from '@/domain/access';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Take over your clinic · Chairside', robots: { index: false, follow: false } };

/** The owner's side of a hand-over (ADR-023). One page, and they're in. */
export default async function ClaimPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = '' } = await searchParams;
  const claim = await describeClaim(token);
  return (
    <main className="login-wrap" id="main">
      <div className="login-card">
        <div className="brand"><span className="brand-mark" aria-hidden="true">C</span><span className="brand-name">Chairside</span></div>
        {claim ? (
          <>
            <h1>{claim.clinicName} is ready</h1>
            <p className="muted">Choose how you’ll sign in. After this, only you and the people you invite can get in.</p>
            <PublicForm
              action={claimAction}
              hidden={{ token }}
              submit="Take over my clinic"
              busy="Setting up…"
              goTo="/start"
              fields={[
                { name: 'fullName', label: 'Your name', value: claim.ownerName, autoComplete: 'name' },
                { name: 'email', label: 'Your email', type: 'email', hint: 'You’ll sign in with this.', autoComplete: 'username' },
                { name: 'password', label: 'Choose a password', type: 'password', hint: 'At least 10 characters. A short sentence is easy to remember.', autoComplete: 'new-password' },
                { name: 'isDentist', label: 'I also treat patients', type: 'check', checked: true },
                { name: 'agreed', label: 'I agree', type: 'check', children: <>I agree to the <a className="link" href="/terms" target="_blank">terms</a> and <a className="link" href="/privacy" target="_blank">privacy notice</a>.</> },
              ]}
            />
            <p className="hint">Free for {TRIAL_DAYS} days. No card needed. If you stop, you can still see and export everything.</p>
          </>
        ) : (
          <>
            <h1>This link doesn’t work any more</h1>
            <p>It was already used, or it ran out. If you’ve taken over your clinic, just sign in. If not, ask whoever sent it for a new one.</p>
            <Link className="primary-link" href="/login">Sign in</Link>
          </>
        )}
      </div>
    </main>
  );
}
