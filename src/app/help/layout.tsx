import type { Metadata } from 'next';
import Link from 'next/link';
import './help.css';

// Built with the release: no session, no database, no visitor data.
export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: { default: 'Chairside help', template: '%s · Chairside help' },
  description: 'How to use Chairside: guides for the front desk, doctors and clinic owners.',
};

export default function HelpLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="help">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="help-top">
        <Link href="/help" className="brand">
          <span className="brand-mark" aria-hidden="true">
            C
          </span>
          <span className="brand-name">Chairside help</span>
        </Link>
        {/* A plain link: the app checks the session itself and asks for a sign-in if needed. */}
        <a className="link" href="/">
          Open Chairside
        </a>
      </header>
      <main id="main">{children}</main>
    </div>
  );
}
