import Link from 'next/link';
import { redirect } from 'next/navigation';
import { consoleNeedsSetup } from '@/console/auth';
import { getOperator } from '@/console/session';
import { ActionForm, Field } from '../ui';
import { consoleSignInAction } from '../actions';

export default async function ConsoleLogin() {
  if (await getOperator()) redirect('/console');
  const setup = await consoleNeedsSetup();
  return (
    <main className="login-wrap" id="main"><div className="login-card">
      <div className="brand"><span className="brand-mark" aria-hidden="true">C</span><span className="brand-name">Chairside Admin</span></div>
      <h1>Sign in</h1>
      <ActionForm action={consoleSignInAction} submit="Sign in" busy="Checking…">
        <Field name="email" label="Email" type="email" autoComplete="username" autoFocus />
        <Field name="password" label="Password" type="password" autoComplete="current-password" />
        <Field name="code" label="Code from your phone" inputMode="numeric" autoComplete="one-time-code" hint="Six digits. Lost your phone? Type a recovery code instead." />
      </ActionForm>
      {setup ? <p className="small">First time? <Link className="link" href="/console/setup">Set up Chairside Admin</Link></p> : null}
      <p className="small muted">Looking for your clinic? <Link className="link" href="/login">Sign in to Chairside</Link></p>
    </div></main>
  );
}
