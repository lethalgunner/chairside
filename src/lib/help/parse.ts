/**
 * The small Markdown subset the help articles use (src/content/help/*.md).
 * Pure: text in, blocks out. Rendered as React elements, never as HTML, so an
 * article can't inject markup. Supported: ## headings, numbered and bulleted
 * lists, | tables |, > tips, >! warnings, ![alt](image), :::roles, and inline
 * **screen words**, *emphasis*, `typed text` and [links](slug#section).
 *
 * House rule: **bold** is only for words exactly as they appear on screen.
 * help.test.ts checks every one against the source, so a renamed button
 * fails the build until its article is updated.
 */

export interface ArticleMeta {
  title: string;
  category: string;
  order: number;
  summary: string;
  /** Capabilities, any of which lets someone do this; turned into role names. */
  can: string[];
  /** Used instead of `can` when a sentence is clearer. */
  who: string | null;
  keywords: string[];
  related: string[];
}

export type Block =
  | { t: 'h2'; text: string; id: string }
  | { t: 'p'; text: string }
  | { t: 'ol' | 'ul'; items: string[] }
  | { t: 'table'; head: string[]; rows: string[][] }
  | { t: 'tip' | 'warn'; text: string }
  | { t: 'img'; alt: string; src: string; w?: number; h?: number }
  | { t: 'roles' };

export type Inline = { t: 'text' | 'ui' | 'em' | 'code'; text: string } | { t: 'link'; text: string; href: string };

export function sectionId(text: string): string {
  return text.toLowerCase().replace(/[’'"“”]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

const list = (s: string | undefined) => (s ?? '').split(',').map((x) => x.trim()).filter(Boolean);

export function parseArticle(source: string): { meta: ArticleMeta; blocks: Block[] } {
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source.replace(/\r\n/g, '\n'));
  if (!m) throw new Error('A help article starts with a --- header block.');
  const head: Record<string, string> = {};
  for (const line of m[1]!.split('\n')) {
    const i = line.indexOf(':');
    if (i < 1) throw new Error(`Header line without a name: "${line}"`);
    head[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  for (const k of ['title', 'category', 'order', 'summary']) if (!head[k]) throw new Error(`Header needs "${k}".`);
  if (!head.can && !head.who) throw new Error('Header needs "can" or "who".');
  return {
    meta: { title: head.title!, category: head.category!, order: Number(head.order), summary: head.summary!, can: list(head.can), who: head.who ?? null, keywords: list(head.keywords), related: list(head.related) },
    blocks: parseBlocks(m[2]!),
  };
}

const cells = (line: string) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());

export function parseBlocks(body: string): Block[] {
  const out: Block[] = [];
  // A blank line ends a block; so does a heading, which stands alone.
  for (const chunk of body.replace(/^(## .*)$/gm, '\n$1\n').split(/\n{2,}/)) {
    const lines = chunk.split('\n').filter((l) => l.trim());
    if (lines.length === 0) continue;
    const first = lines[0]!;
    const img = /^!\[([^\]]+)\]\(([a-z0-9-]+\.webp)\)$/.exec(first);
    if (first.startsWith('## ')) out.push({ t: 'h2', text: first.slice(3).trim(), id: sectionId(first.slice(3)) });
    else if (img) out.push({ t: 'img', alt: img[1]!, src: img[2]! });
    else if (first === ':::roles') out.push({ t: 'roles' });
    else if (first.startsWith('>!')) out.push({ t: 'warn', text: lines.map((l) => l.replace(/^>!?\s*/, '')).join(' ') });
    else if (first.startsWith('>')) out.push({ t: 'tip', text: lines.map((l) => l.replace(/^>\s*/, '')).join(' ') });
    else if (first.startsWith('|')) out.push({ t: 'table', head: cells(first), rows: lines.slice(2).map(cells) });
    else if (/^\d+\. /.test(first)) out.push({ t: 'ol', items: lines.map((l) => l.replace(/^\d+\. /, '')) });
    else if (first.startsWith('- ')) out.push({ t: 'ul', items: lines.map((l) => l.replace(/^- /, '')) });
    else out.push({ t: 'p', text: lines.join(' ') });
  }
  return out;
}

const INLINE = /\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`|\[([^\]]+)\]\(([a-z0-9-]+(?:#[a-z0-9-]+)?)\)/g;

export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  let at = 0;
  for (const m of text.matchAll(INLINE)) {
    if (m.index > at) out.push({ t: 'text', text: text.slice(at, m.index) });
    if (m[1]) out.push({ t: 'ui', text: m[1] });
    else if (m[2]) out.push({ t: 'em', text: m[2] });
    else if (m[3]) out.push({ t: 'code', text: m[3] });
    else out.push({ t: 'link', text: m[4]!, href: m[5]! });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ t: 'text', text: text.slice(at) });
  return out;
}

export const plain = (text: string) => parseInline(text).map((i) => i.text).join('');

/** Every string in a block, before inline parsing. */
export function blockTexts(b: Block): string[] {
  switch (b.t) {
    case 'ol':
    case 'ul':
      return b.items;
    case 'table':
      return [...b.head, ...b.rows.flat()];
    case 'img':
      return [b.alt];
    case 'roles':
      return [];
    default:
      return [b.text];
  }
}
