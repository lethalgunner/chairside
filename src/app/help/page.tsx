import Link from 'next/link';
import { displayDate } from '@/domain/dates';
import { WHATS_NEW } from '@/domain/help';
import { articlesByCategory } from '@/lib/help/content';
import { Card } from '@/components/ui';
import HelpSearch from './HelpSearch';

const START_WITH = ['start-here', 'make-a-bill', 'take-a-payment', 'close-the-day', 'sign-in', 'on-screen-messages'];

/** Help centre home. */
export default function HelpHome() {
  const cats = articlesByCategory();
  const all = cats.flatMap((c) => c.articles);
  return (
    <>
      <div className="help-hero">
        <h1>Help</h1>
        <p>Search for a task, or paste the message on your screen.</p>
        <HelpSearch autoAnchor />
        <ul className="help-start" aria-label="Most used">
          {START_WITH.map((s) => all.find((a) => a.slug === s)!).map((a) => (
            <li key={a.slug}>
              <Link href={`/help/${a.slug}`}>{a.title}</Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="help-cats">
        {cats.map((c) => (
          <section key={c.id} id={`topic-${c.id}`} aria-labelledby={`c-${c.id}`}>
            <h2 id={`c-${c.id}`}>{c.title}</h2>
            <p className="muted small">{c.sub}</p>
            <ul>
              {c.articles.map((a) => (
                <li key={a.slug}>
                  <Link className="link" href={`/help/${a.slug}`}>
                    {a.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div id="whats-new">
        <Card title="What’s new">
          {WHATS_NEW.map((r) => (
            <div key={r.id} className="release">
              <h3>{displayDate(r.date)}</h3>
              <ul>
                {r.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </div>
          ))}
        </Card>
      </div>
    </>
  );
}
