'use client';

import { useState, useTransition } from 'react';

type Answer = { ok: boolean; error?: string; fieldErrors?: Record<string, string> };
export interface PublicField {
  name: string;
  label: string;
  type?: 'text' | 'email' | 'tel' | 'password' | 'textarea' | 'select' | 'check';
  hint?: string;
  options?: readonly string[];
  value?: string;
  checked?: boolean;
  autoComplete?: string;
  /** Rich label for a tick box, e.g. with links. */
  children?: React.ReactNode;
}

/** The form on /claim and /demo: keeps what was typed, puts the cursor on the first problem. */
export default function PublicForm({ action, fields, hidden = {}, submit, busy, goTo, done, trap }: { action: (f: FormData) => Promise<Answer>; fields: PublicField[]; hidden?: Record<string, string>; submit: string; busy: string; goTo?: string; done?: React.ReactNode; trap?: string }) {
  const [res, setRes] = useState<Answer | null>(null);
  const [pending, start] = useTransition();
  const errors = res?.fieldErrors ?? {};
  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const el = e.currentTarget;
    const form = new FormData(el);
    start(async () => {
      let r: Answer;
      try {
        r = await action(form);
      } catch {
        r = { ok: false, error: 'That didn’t go through. Check the internet and press again.' };
      }
      if (r.ok && goTo) return window.location.assign(goTo);
      setRes(r);
      const first = fields.find((f) => r.fieldErrors?.[f.name]);
      if (first) (el.elements.namedItem(first.name) as HTMLElement | null)?.focus();
    });
  }
  if (res?.ok && done) return <div role="status">{done}</div>;
  return (
    <form className="stack" onSubmit={onSubmit} noValidate>
      {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {trap ? <div className="sr-only" aria-hidden="true"><label>Leave this empty<input name={trap} tabIndex={-1} autoComplete="off" /></label></div> : null}
      {fields.map((f) => {
        const id = `p-${f.name}`;
        const err = errors[f.name];
        const p = { id, name: f.name, 'aria-invalid': !!err, 'aria-describedby': [f.hint ? `${id}-h` : '', err ? `${id}-e` : ''].filter(Boolean).join(' ') || undefined, className: err ? 'err' : undefined };
        const below = <>{f.hint ? <div className="hint" id={`${id}-h`}>{f.hint}</div> : null}{err ? <div className="hint err-text" id={`${id}-e`}>{err}</div> : null}</>;
        if (f.type === 'check') return <div key={f.name}><label className="ack"><input type="checkbox" {...p} defaultChecked={f.checked} /><span>{f.children ?? f.label}</span></label>{below}</div>;
        return (
          <div className="field" key={f.name}>
            <label htmlFor={id}>{f.label}</label>
            {f.type === 'textarea' ? <textarea {...p} rows={3} defaultValue={f.value} /> : f.type === 'select' ? <select {...p} defaultValue={f.value ?? ''}><option value="">Pick one</option>{f.options!.map((o) => <option key={o}>{o}</option>)}</select> : <input {...p} type={f.type ?? 'text'} defaultValue={f.value} autoComplete={f.autoComplete} />}
            {below}
          </div>
        );
      })}
      {res && !res.ok && res.error ? <div className="callout warn" role="alert">{res.error}</div> : null}
      <button className="primary" type="submit" disabled={pending}>{pending ? busy : submit}</button>
    </form>
  );
}
