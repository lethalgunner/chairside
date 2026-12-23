import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { allArticles, articlesByCategory, getArticle } from '@/lib/help/content';
import { whoCan } from '@/lib/help/who';
import Blocks from '../Blocks';
import HelpSearch from '../HelpSearch';

export function generateStaticParams() {
  return allArticles().map((a) => ({ slug: a.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = getArticle((await params).slug);
  return a ? { title: a.title, description: a.summary } : {};
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) notFound();
  const cats = articlesByCategory();
  const cat = cats.find((c) => c.id === a.category)!;
  const sections = a.blocks.flatMap((b) => (b.t === 'h2' ? [b] : []));
  const related = a.related.map((s) => getArticle(s)!);
  return (
    <div className="help-cols">
      <nav className="help-nav" aria-label="Help topics">
        {cats.map((c) => (
          <details key={c.id} open={c.id === a.category}>
            <summary>{c.title}</summary>
            <ul>
              {c.articles.map((x) => (
                <li key={x.slug}>
                  <Link href={`/help/${x.slug}`} aria-current={x.slug === slug ? 'page' : undefined}>
                    {x.title}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </nav>
      <article className="help-article">
        <HelpSearch />
        <p className="help-crumb">
          <Link className="link" href="/help">Help</Link> <span aria-hidden="true">›</span> <Link className="link" href={`/help#topic-${cat.id}`}>{cat.title}</Link>
        </p>
        <h1>{a.title}</h1>
        <p className="help-lead">{a.summary}</p>
        <p className="help-who"><span>Who can do this:</span> {whoCan(a)}</p>
        {sections.length > 2 ? (
          <nav className="help-toc" aria-label="On this page">
            <ul>{sections.map((s) => <li key={s.id}><a className="link" href={`#${s.id}`}>{s.text}</a></li>)}</ul>
          </nav>
        ) : null}
        <Blocks blocks={a.blocks} />
        <footer>
          {related.length > 0 ? (
            <section aria-labelledby="related">
              <h2 id="related">Related</h2>
              <ul>{related.map((r) => <li key={r.slug}><Link className="link" href={`/help/${r.slug}`}>{r.title}</Link></li>)}</ul>
            </section>
          ) : null}
          <section aria-labelledby="stuck">
            <h2 id="stuck">Still stuck?</h2>
            <p>Ask your clinic owner, who can reach Chairside support. Tell them the screen, the branch and the exact words of any message. Hide patient names in photos.</p>
          </section>
        </footer>
      </article>
    </div>
  );
}
