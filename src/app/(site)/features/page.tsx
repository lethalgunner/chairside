import type { Metadata } from 'next';
import Link from 'next/link';
import { FEATURES, NOT_YET } from '@/content/site';

export const metadata: Metadata = { title: 'What it does', description: 'Everything Chairside does for a dental clinic today, and what it doesn’t do yet.', alternates: { canonical: '/features' } };

export default function Features() {
  return (
    <>
      <section className="s-hero page"><div className="s-wrap"><h1>What Chairside does</h1><p className="s-lead">All of this works today. Each one links to the page that shows you how.</p></div></section>
      <section className="s-sec" style={{ paddingTop: 20 }}>
        <div className="s-wrap">
          {FEATURES.map((g) => (
            <div className="s-feat" key={g.title}><div><h2>{g.title}</h2><p>{g.lead}</p></div>
              <dl>{g.items.map((i) => <div key={i.name}><dt><Link className="s-text" href={`/help/${i.help}`}>{i.name}</Link></dt><dd>{i.text}</dd></div>)}</dl></div>
          ))}
        </div>
      </section>
      <section className="s-sec tint" id="not-yet">
        <div className="s-wrap">
          <h2>What it doesn’t do yet</h2>
          <p className="s-sub">If one of these is a must for you, tell us when we talk. It helps us decide what comes next.</p>
          <ul className="s-list" style={{ marginTop: 30, maxWidth: 560 }}>{NOT_YET.map((n) => <li key={n} style={{ padding: '12px 0' }}>{n}</li>)}</ul>
          <p style={{ marginTop: 22 }}><Link className="s-text" href="/help/not-yet">What to do about each one for now</Link></p>
        </div>
      </section>
      <section className="s-sec s-last"><div className="s-wrap"><h2>Easier to show than to list</h2><div className="s-cta"><Link className="s-btn dark" href="/demo">Book a demo</Link></div></div></section>
    </>
  );
}
