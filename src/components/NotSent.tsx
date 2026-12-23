'use client';

import { UPDATED } from '@/lib/nav/use-action-form';

/** Why a form didn't go through, from useActionForm (T23, LET-186). Renders nothing when there is no message. */
export default function NotSent({ message }: { message: string | null }) {
  return message ? (
    <div className="callout warn" role="alert">
      {message}
      {message === UPDATED ? (
        <>
          {' '}
          <button type="button" className="linkish" onClick={() => window.location.reload()}>
            Reload the page
          </button>
        </>
      ) : null}
    </div>
  ) : null;
}
