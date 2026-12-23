import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_NAV, siteIndexed, siteUrl } from '@/content/site';
import Logo from './Logo';
import './site.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: 'Chairside: the front desk and the books of a dental clinic, together', template: '%s · Chairside' },
  description: 'Appointments, bills, payments and the day close for Indian dental clinics, in one place. Nothing done goes unbilled.',
  robots: siteIndexed() ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: { type: 'website', siteName: 'Chairside', locale: 'en_IN', images: [{ url: '/site/og.png', width: 1200, height: 630, alt: 'Chairside. Every patient seen. Every rupee accounted for.' }] },
  twitter: { card: 'summary_large_image' },
};

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site">
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="s-head">
        <div className="s-wrap">
          <Link className="s-logo" href="/welcome"><Logo />Chairside</Link>
          <nav aria-label="Main">{SITE_NAV.map((n) => <Link key={n.href} href={n.href}>{n.label}</Link>)}</nav>
          <details className="s-menu"><summary>Menu</summary><div>{SITE_NAV.map((n) => <Link key={n.href} href={n.href}>{n.label}</Link>)}<Link href="/login">Sign in</Link></div></details>
          <div className="s-end"><Link className="s-signin" href="/login">Sign in</Link><Link className="s-btn small" href="/demo">Book a demo</Link></div>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="s-foot">
        <div className="s-wrap">
          <span className="s-logo"><Logo size={28} />Chairside</span>
          {SITE_NAV.map((n) => <Link key={n.href} href={n.href}>{n.label}</Link>)}
          <Link href="/demo">Book a demo</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/login">Sign in</Link>
          <p>Made in India for dental clinics. The pictures on this site show a made-up clinic; no real patient appears anywhere.</p>
        </div>
      </footer>
    </div>
  );
}
