'use client';

import Link from 'next/link';

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="state-block">
      <h1>This page didn’t load</h1>
      <p className="muted">Check the internet and try again. Bills and payments already saved are safe and are never saved twice; if it keeps happening, tell Chairside what you were doing.</p>
      <div className="actions">
        <button className="primary" onClick={() => reset()}>
          Try again
        </button>
        <Link className="secondary" href="/">
          Go to dashboard
        </Link>
      </div>
    </div>
  );
}
