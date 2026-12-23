'use client';

import { unstable_isUnrecognizedActionError, useRouter } from 'next/navigation';
import { useCallback, useRef, useState } from 'react';
import { afterAction } from './after-action';
import { isSignedOutResult, loginHref } from './safe-next';

/** Shown when the action never reached the server or its answer never came back (T23, Q12). */
export const NOT_SENT = 'Not sent: check the internet and press again. Nothing was saved.';

/**
 * Shown when the page was opened before an update went live (LET-186). The new
 * version doesn't know the old page's buttons, so pressing again can't help
 * and the internet isn't to blame: only a reload does. Nothing ran.
 */
export const UPDATED = 'Chairside was just updated. Reload the page, then try again. Nothing was saved.';

/**
 * Submit state for a form that calls a server action (T18). Replaces
 * useTransition in forms: `busy` turns on at submit and stays on through the
 * navigation that follows (or its hard fallback), so there is no window for a
 * second submit. A second call while busy is ignored.
 */
export function useActionForm(form: string) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [notSent, setNotSent] = useState<string | null>(null);
  const inFlight = useRef(false);

  const release = useCallback(() => {
    inFlight.current = false;
    setBusy(false);
  }, []);

  /**
   * Run the action. Returns null when another submit is already running, or
   * when the call itself failed (network down, request dropped): then the form
   * keeps everything typed, `notSent` holds the message to show, and pressing
   * again is safe because bills and payments reuse their idempotency key.
   *
   * Also null when the session had run out (T29, QA Q13): the action saved
   * nothing, and the page loads the sign-in screen with "You were signed out.
   * Nothing was saved." and a `next` that brings the person back to this page.
   * The button stays busy until the page unloads.
   */
  const send = useCallback(async <T,>(call: () => Promise<T>): Promise<T | null> => {
    if (inFlight.current) return null;
    inFlight.current = true;
    setBusy(true);
    setNotSent(null);
    try {
      const res = await call();
      if (isSignedOutResult(res)) {
        window.location.assign(loginHref(window.location.pathname + window.location.search, true));
        return null;
      }
      return res;
    } catch (err) {
      inFlight.current = false;
      setBusy(false);
      setNotSent(unstable_isUnrecognizedActionError(err) ? UPDATED : NOT_SENT);
      return null;
    }
  }, []);

  /** Go to `to`, or refresh this page. Busy is released once the soft navigation lands; a hard fallback reloads the page anyway. */
  const navigate = useCallback(
    async (to?: string) => {
      const how = await afterAction(router, { form, to });
      if (how === 'soft') release();
    },
    [router, form, release],
  );

  return { busy, notSent, send, release, navigate };
}
