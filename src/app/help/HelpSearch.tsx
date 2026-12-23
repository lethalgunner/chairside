'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { OLD_HELP_ANCHORS } from '@/domain/help';
import { searchHelp, type SearchEntry } from '@/lib/help/search';

/** Search runs in the browser: what people type is never sent anywhere. */
export default function HelpSearch({ autoAnchor = false }: { autoAnchor?: boolean }) {
  const router = useRouter();
  const id = useId();
  const [q, setQ] = useState('');
  const [index, setIndex] = useState<SearchEntry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const loading = useRef(false);

  useEffect(() => {
    const to = autoAnchor ? OLD_HELP_ANCHORS[window.location.hash.slice(1)] : undefined;
    if (to) router.replace(`/help/${to}`);
  }, [autoAnchor, router]);

  function load() {
    if (loading.current || index) return;
    loading.current = true;
    setFailed(false);
    fetch('/help/search.json')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: SearchEntry[]) => setIndex(d))
      .catch(() => setFailed(true))
      .finally(() => {
        loading.current = false;
      });
  }

  const hits = useMemo(() => (index ? searchHelp(index, q) : []), [index, q]);
  const asked = q.trim().length > 1;

  return (
    <form
      role="search"
      className="help-search"
      onSubmit={(e) => {
        e.preventDefault();
        if (hits[0]) router.push(`/help/${hits[0].slug}`);
      }}
    >
      <label htmlFor={id} className="sr-only">
        Search help
      </label>
      <input
        id={id}
        type="search"
        placeholder="e.g. cancel a bill"
        value={q}
        onFocus={load}
        onChange={(e) => {
          load();
          setQ(e.target.value);
        }}
        autoComplete="off"
      />
      <p className="sr-only" role="status">
        {asked && index ? `${hits.length} ${hits.length === 1 ? 'article' : 'articles'} found` : ''}
      </p>
      {asked && failed ? <p className="help-none">Search didn’t load. Check the internet, or pick a topic below.</p> : null}
      {asked && index && hits.length === 0 ? <p className="help-none">Nothing found for “{q.trim()}”. Try fewer words, or pick a topic below.</p> : null}
      {asked && hits.length > 0 ? (
        <ul className="help-hits" aria-label="Search results">
          {hits.map((h) => (
            <li key={h.slug}>
              <Link href={`/help/${h.slug}`}>
                <strong>{h.title}</strong>
                <span className="muted small">{h.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </form>
  );
}
