'use client';

import { useState } from 'react';
import type { ConsoleResult } from '../shared';
import { ActionForm, Field } from '../ui';
import { confirmSetupAction, startSetupAction } from '../actions';

export default function SetupSteps({ email, min, done }: { email: string; min: number; done: boolean }) {
  const [secret, setSecret] = useState<{ qr: { size: number; d: string }; text: string } | null>(null);
  const [codes, setCodes] = useState<string[] | null>(null);
  const start = async (f: FormData): Promise<ConsoleResult> => {
    const r = await startSetupAction(f);
    if (r.ok && r.secret) setSecret(r.secret);
    return r;
  };
  const finish = async (f: FormData): Promise<ConsoleResult> => {
    const r = await confirmSetupAction(f);
    if (r.ok && r.codes) setCodes(r.codes);
    return r.ok ? { ok: true } : r;
  };
  if (codes) {
    return (
      <>
        <h2 style={{ fontSize: 16 }}>Save these recovery codes</h2>
        <p>Each one signs you in once if you lose your phone. Put them in your password manager or print them. They won’t be shown again.</p>
        <ul className="c-codes">{codes.map((c) => <li key={c}>{c}</li>)}</ul>
        {/* A full load, so the setup page (now shut) isn't refreshed under the codes. */}
        <a className="primary-link" href="/console">I’ve saved them. Open Chairside Admin</a>
      </>
    );
  }
  if (done) return <a className="primary-link" href="/console">It’s set up. Open Chairside Admin</a>;
  if (secret) {
    return (
      <>
        <p>Scan this with an authenticator app on your phone, like Google Authenticator or your password manager.</p>
        <svg className="c-qr" viewBox={`-4 -4 ${secret.qr.size + 8} ${secret.qr.size + 8}`} width="190" height="190" role="img" aria-label="QR code for your authenticator app" shapeRendering="crispEdges"><path d={secret.qr.d} fill="#000" /></svg>
        <p className="small muted">Can’t scan? Type this into the app: <span className="mono">{secret.text}</span></p>
        <ActionForm action={finish} submit="Finish" busy="Checking…"><Field name="code" label="The six digits it shows now" inputMode="numeric" autoComplete="one-time-code" autoFocus /></ActionForm>
      </>
    );
  }
  return (
    <>
      <p className="muted">For {email}. This is a separate login from your clinic’s, with a code from your phone every time.</p>
      <ActionForm action={start} submit="Continue" busy="Checking…">
        <Field name="currentPassword" label="Your current Chairside password" type="password" autoComplete="current-password" autoFocus />
        <Field name="password" label="New password for Chairside Admin" type="password" autoComplete="new-password" hint={`At least ${min} characters, and different from the one above.`} />
        <Field name="confirm" label="Type the new one again" type="password" autoComplete="new-password" />
      </ActionForm>
    </>
  );
}
