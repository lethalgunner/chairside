import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE } from '@/content/site';

export const metadata: Metadata = { title: 'Privacy notice', alternates: { canonical: '/privacy' } };

// ⚖️ A lawyer must read this before the first clinic outside the family. Facts here were checked against the code on 23 Dec 2026.
export default function Privacy() {
  return (
    <div className="s-wrap"><div className="s-prose">
      <h1 style={{ fontSize: 40 }}>Privacy notice</h1>
      <p>For early access. Last updated {SITE.updated}.{SITE.legalName ? ` Chairside is run by ${SITE.legalName}.` : ''}</p>
      <h2>If you’re a patient of a clinic that uses Chairside</h2>
      <p>Your clinic decides what to record about you and why. We store it for them and use it only to run Chairside for them. To see, correct or delete it, ask your clinic.</p>
      <h2>If you work at a clinic</h2>
      <p>We keep your name, email, role and a scrambled form of your password, and a record of what you do in Chairside, so the clinic can trust its own books.</p>
      <h2>If you ask for a demo</h2>
      <p>We keep what you type in the form: your name, clinic, city, mobile number and note. We use it to contact you about Chairside and for nothing else. Ask us to delete it and we will.</p>
      <h2>Where it’s kept</h2>
      <p>Clinic records are stored in Mumbai, with Supabase, which runs our database. Vercel runs the website and app. Both keep ordinary technical logs, such as the address a request came from. They work for us and may not use your data for themselves.</p>
      <h2>What we don’t do</h2>
      <ul>
        <li>We don’t sell data or show adverts.</li>
        <li>We don’t use advertising or tracking cookies. The only cookies keep you signed in and remember your branch.</li>
        <li>We don’t read a clinic’s patient records unless the clinic asks for help or the law requires it.</li>
      </ul>
      <h2>If a clinic leaves</h2>
      <p>The owner can download everything first. When they ask us to delete the clinic’s data, we do, apart from anything the law says must be kept.</p>
      <h2>If something goes wrong</h2>
      <p>If we find that someone has seen data they shouldn’t have, we’ll tell the clinics affected as soon as we can, and help them do what the law asks.</p>
      <h2>Contact</h2>
      <p>{SITE.contactEmail ? <>Write to <a className="s-text" href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.</> : <>Use the <Link className="s-text" href="/demo">contact form</Link> and say it’s about privacy.</>}</p>
    </div></div>
  );
}
