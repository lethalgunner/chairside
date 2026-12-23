/** Help search. Pure and small: every word typed must match somewhere, titles count most. */

export interface SearchEntry {
  slug: string;
  title: string;
  category: string;
  summary: string;
  keywords: string;
  headings: { id: string; text: string }[];
  body: string;
}

export interface SearchHit {
  slug: string;
  title: string;
  category: string;
  summary: string;
}

const norm = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[^\p{L}\p{N}']+/gu, ' ').trim();
/** Words that would match half the articles. */
const NOISE = new Set(['a', 'an', 'the', 'to', 'do', 'i', 'how', 'is', 'of', 'in', 'on', 'my', 'for', 'and', 'can', 'what', 'does', 'it']);

function score(text: string, word: string): number {
  const t = ` ${norm(text)} `;
  if (t.includes(` ${word} `)) return 2;
  return t.includes(` ${word}`) ? 1 : 0;
}

export function searchHelp(index: readonly SearchEntry[], query: string, limit = 8): SearchHit[] {
  const all = norm(query).split(' ').filter(Boolean);
  const words = all.filter((w) => !NOISE.has(w));
  if (words.length === 0) return [];
  const phrase = norm(query);
  const scored: { e: SearchEntry; s: number }[] = [];
  for (const e of index) {
    let total = 0;
    let missed = false;
    for (const w of words) {
      const s = score(e.title, w) * 10 + score(e.keywords, w) * 6 + Math.max(0, ...e.headings.map((h) => score(h.text, w))) * 4 + score(e.summary, w) * 3 + score(e.body, w);
      if (s === 0) missed = true;
      total += s;
    }
    if (missed) continue;
    if (words.length > 1 && norm(e.body).includes(phrase)) total += 25;
    scored.push({ e, s: total });
  }
  return scored
    .sort((a, b) => b.s - a.s || a.e.title.localeCompare(b.e.title))
    .slice(0, limit)
    .map(({ e }) => ({ slug: e.slug, title: e.title, category: e.category, summary: e.summary }));
}
