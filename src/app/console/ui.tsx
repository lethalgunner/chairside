'use client';

import { createContext, useContext, useEffect, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { waLink, type ConsoleResult, type LinkOut } from './shared';

type Action = (form: FormData) => Promise<ConsoleResult>;
const Errors = createContext<Record<string, string>>({});

/**
 * One form for every console action. What was typed stays on an error, the
 * button can't be pressed twice, and `confirm` asks first in plain words
 * inside the page (no browser pop-up).
 */
export function ActionForm({ action, submit, busy = 'Saving…', confirm, children, className = 'stack', tone = 'primary', hideOnLink }: { action: Action; submit: string; busy?: string; confirm?: string; children?: React.ReactNode; className?: string; tone?: 'primary' | 'secondary-btn' | 'danger-btn'; hideOnLink?: boolean }) {
  const [res, setRes] = useState<ConsoleResult | null>(null);
  const [asking, setAsking] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (res && !res.ok) (document.querySelector('[data-first-error] input, [data-first-error] select, [data-first-error] textarea') as HTMLElement | null)?.focus();
    if (res?.ok && (res.link || res.codes)) top.current?.focus();
  }, [res]);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    if (confirm && !asking) return setAsking(true);
    const form = new FormData(e.currentTarget);
    if (res && !res.ok && res.confirmField) form.set(res.confirmField, '1');
    start(async () => {
      try {
        const r = await action(form);
        setRes(r);
        setAsking(false);
        if (!r.ok && r.signedOut) return router.push('/console/login');
        if (r.ok && r.goto) return router.push(r.goto);
        if (r.ok) router.refresh();
      } catch {
        setAsking(false);
        setRes({ ok: false, error: 'That didn’t reach Chairside, so nothing was saved. If Chairside was just updated, reload the page and try again.' });
      }
    });
  }
  const errors = res && !res.ok ? res.fieldErrors ?? {} : {};
  const link = res?.ok ? res.link : undefined;
  return (
    <Errors.Provider value={errors}>
      <div className="c-form">
      {link ? <div ref={top} tabIndex={-1}><LinkCard link={link} /></div> : null}
      {hideOnLink && link ? null : (
        <form className={className} onSubmit={onSubmit} noValidate>
          {children}
          {res && !res.ok && res.error ? <div className="callout warn" role="alert">{res.error}</div> : null}
          {res?.ok && res.message ? <div className="callout" role="status">{res.message}</div> : null}
          {asking ? (
            <div className="c-ask" role="alertdialog" aria-label="Are you sure?">
              <p>{confirm}</p>
              <div className="page-actions">
                <button className={tone === 'danger-btn' ? 'danger-btn' : 'primary'} type="submit" disabled={pending} autoFocus>{pending ? busy : `Yes, ${submit.charAt(0).toLowerCase()}${submit.slice(1)}`}</button>
                <button className="secondary-btn" type="button" onClick={() => setAsking(false)} disabled={pending}>No, go back</button>
              </div>
            </div>
          ) : (
            <div><button className={tone} type="submit" disabled={pending}>{pending ? busy : submit}</button></div>
          )}
        </form>
      )}
      </div>
    </Errors.Provider>
  );
}

export function Field({ name, label, hint, options, children, ...input }: { name: string; label: string; hint?: string; /** A pick list, for server pages (which can't pass `children` as a function). */ options?: { value: string; label: string }[]; children?: (p: { id: string; name: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => React.ReactNode } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'children'>) {
  const errors = useContext(Errors);
  const err = errors[name];
  const first = err && Object.keys(errors)[0] === name;
  const id = `f-${name}`;
  const described = [hint ? `${id}-hint` : '', err ? `${id}-err` : ''].filter(Boolean).join(' ') || undefined;
  const p = { id, name, 'aria-invalid': !!err, 'aria-describedby': described };
  return (
    <div className="field" {...(first ? { 'data-first-error': '' } : {})}>
      <label htmlFor={id}>{label}</label>
      {children ? children(p) : options ? <select {...p} defaultValue={input.defaultValue as string}>{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select> : <input {...input} {...p} className={err ? 'err' : undefined} />}
      {hint ? <div className="hint" id={`${id}-hint`}>{hint}</div> : null}
      {err ? <div className="hint err-text" id={`${id}-err`}>{err}</div> : null}
    </div>
  );
}

export function LinkCard({ link }: { link: LinkOut }) {
  const [copied, setCopied] = useState(false);
  return (
    <section className="c-link" aria-label={link.title}>
      <h3>{link.title}</h3>
      <input readOnly value={link.url} aria-label="The link" onFocus={(e) => e.currentTarget.select()} />
      <div className="page-actions">
        <a className="primary-link" href={waLink(link.phone, link.message)} target="_blank" rel="noreferrer">Send on WhatsApp</a>
        <button className="secondary-btn" type="button" onClick={() => { void navigator.clipboard.writeText(link.url).then(() => setCopied(true), () => setCopied(false)); }}>{copied ? 'Copied' : 'Copy link'}</button>
      </div>
      <p className="muted small">{link.note} It’s shown only this once.</p>
    </section>
  );
}

export function ConsoleNav({ items }: { items: { href: string; label: string; count?: number }[] }) {
  const path = usePathname();
  return (
    <nav className="main" aria-label="Chairside Admin">
      {items.map((i) => {
        const on = i.href === '/console' ? path === '/console' || path.startsWith('/console/clinics') || path === '/console/new' : path.startsWith(i.href);
        return <Link key={i.href} href={i.href} className={on ? 'active' : undefined} aria-current={on ? 'page' : undefined}>{i.label}{i.count ? <span className="count">{i.count}</span> : null}</Link>;
      })}
    </nav>
  );
}
