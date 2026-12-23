import Link from 'next/link';
import { eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { consoleNeedsSetup, mayStartSetup, MIN_CONSOLE_PASSWORD } from '@/console/auth';
import { getOperator } from '@/console/session';
import { getDb } from '@/db/client';
import { users } from '@/db/schema';
import { getContext } from '@/lib/auth';
import SetupSteps from './SetupSteps';

/** First-time setup. Only for the one login named in console/auth.ts, only until it is done. */
export default async function ConsoleSetup() {
  const done = !(await consoleNeedsSetup());
  // Finishing re-renders this page: keep the form's place, so the recovery codes it is showing stay on screen.
  if (done && !(await getOperator())) redirect('/console/login');
  const ctx = await getContext();
  const [u] = ctx ? await getDb().select({ email: users.email }).from(users).where(eq(users.id, ctx.userId)).limit(1) : [];
  const allowed = !!u?.email && mayStartSetup(u.email);
  return (
    <main className="login-wrap" id="main"><div className="login-card">
      <div className="brand"><span className="brand-mark" aria-hidden="true">C</span><span className="brand-name">Chairside Admin</span></div>
      <h1>Set up Chairside Admin</h1>
      {allowed ? <SetupSteps done={done} email={u!.email!} min={MIN_CONSOLE_PASSWORD} /> : (
        <><p>{ctx ? 'This Chairside login can’t set up the admin panel. Sign out, then sign in as KS.' : 'Sign in to Chairside as KS in this browser first, then open this page again.'}</p>
          <Link className="primary-link" href={ctx ? '/' : '/login'}>{ctx ? 'Go to Chairside' : 'Sign in to Chairside'}</Link></>
      )}
    </div></main>
  );
}
