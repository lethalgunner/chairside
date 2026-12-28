'use client';

import { useState } from 'react';
import { backToTestBillsAction, realBillsAction } from '@/app/actions/settings';
import NotSent from '@/components/NotSent';
import { useActionForm } from '@/lib/nav/use-action-form';

export function SwitchToReal() {
  const { busy, notSent, send, release, navigate } = useActionForm('bills.real');
  const [only, setOnly] = useState(false);
  const [ca, setCa] = useState(false);
  const [error, setError] = useState<string | null>(null);
  function go(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    void (async () => {
      const res = await send(() => realBillsAction({ onlyHere: only, caSeen: ca }));
      if (!res) return;
      if (!res.ok) { release(); return setError(res.error); }
      await navigate();
    })();
  }
  return (
    <form onSubmit={go} aria-label="Switch to real bills">
      <label className="ack"><input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} /> We make all our bills in Chairside now, not in our old software</label>
      <label className="ack"><input type="checkbox" checked={ca} onChange={(e) => setCa(e.target.checked)} /> Our CA has seen a printed bill and is happy with it</label>
      {error ? <div className="callout warn" role="alert">{error}</div> : null}
      <NotSent message={notSent} />
      <div className="actions"><button className="primary" type="submit" disabled={busy || !only || !ca}>{busy ? 'Switching…' : 'Switch to real bills'}</button></div>
    </form>
  );
}

export function BackToTest() {
  const { busy, notSent, send, release, navigate } = useActionForm('bills.back_to_test');
  const [error, setError] = useState<string | null>(null);
  return (
    <>
      {error ? <div className="callout warn" role="alert">{error}</div> : null}
      <NotSent message={notSent} />
      <button type="button" className="secondary-btn" disabled={busy} onClick={() => void (async () => {
        const res = await send(() => backToTestBillsAction());
        if (!res) return;
        if (!res.ok) { release(); return setError(res.error); }
        await navigate();
      })()}>{busy ? 'Going back…' : 'Go back to test bills'}</button>
    </>
  );
}
