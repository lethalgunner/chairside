'use client';

import { useState } from 'react';
import { changePasswordAction } from '@/app/actions/settings';
import NotSent from '@/components/NotSent';
import { useActionForm } from '@/lib/nav/use-action-form';

const EMPTY = { current: '', next: '', again: '' };
const FIELDS = [
  { k: 'current', label: 'Current password', auto: 'current-password' },
  { k: 'next', label: 'New password', auto: 'new-password', hint: 'At least 10 characters.' },
  { k: 'again', label: 'New password again', auto: 'new-password' },
] as const;

export default function PasswordForm() {
  const { busy, notSent, send, release } = useActionForm('account.password');
  const [d, setD] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setErrors({});
    setSaved(false);
    void (async () => {
      const res = await send(() => changePasswordAction(d));
      if (!res) return;
      release();
      if (!res.ok) return setError(res.error);
      if (!res.data.ok) return setErrors(res.data.fieldErrors);
      setD(EMPTY);
      setSaved(true);
    })();
  }
  return (
    <form onSubmit={save} noValidate aria-label="Change password" className="narrow">
      {FIELDS.map((f) => (
        <div className="field" key={f.k}>
          <label htmlFor={`pw-${f.k}`}>{f.label}</label>
          <input id={`pw-${f.k}`} type="password" autoComplete={f.auto} value={d[f.k]} onChange={(e) => setD((x) => ({ ...x, [f.k]: e.target.value }))} aria-invalid={!!errors[f.k]} aria-describedby={errors[f.k] ? `pw-${f.k}-err` : undefined} className={errors[f.k] ? 'err' : undefined} />
          {errors[f.k] ? <div className="hint err-text" id={`pw-${f.k}-err`}>{errors[f.k]}</div> : 'hint' in f ? <div className="hint">{f.hint}</div> : null}
        </div>
      ))}
      {error ? <div className="callout warn" role="alert">{error}</div> : null}
      {saved ? <div className="callout good" role="status">Password changed. You’re signed out everywhere else.</div> : null}
      <NotSent message={notSent} />
      <div className="actions"><button className="primary" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Change password'}</button></div>
    </form>
  );
}
