'use client';

import { unstable_isUnrecognizedActionError } from 'next/navigation';

/**
 * For pages outside the signed-in screens (sign-in above all) and the menu
 * itself; screens inside have their own. Most often this is a sign-in page
 * left open while a new version went live (LET-186): a reload fixes it.
 */
export default function RootError({ error }: { error: Error & { digest?: string } }) {
  const updated = unstable_isUnrecognizedActionError(error);
  return (
    <main className="login-wrap">
      <div className="card login-card">
        <div className="body stack" role="alert">
          <h1>{updated ? 'Chairside was just updated' : 'This page didn’t load'}</h1>
          <p>{updated ? 'Reload the page, then sign in as usual. Nothing was lost.' : 'Check the internet, then reload the page. Bills and payments already saved are safe.'}</p>
          <button type="button" className="primary" onClick={() => window.location.reload()}>
            Reload the page
          </button>
        </div>
      </div>
    </main>
  );
}
