import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { allArticles, searchIndex } from '@/lib/help/content';
import { generatedSource, loadArticles } from '@/lib/help/load';
import { blockTexts, parseArticle, parseInline } from '@/lib/help/parse';
import { searchHelp } from '@/lib/help/search';
import { whoCan } from '@/lib/help/who';
import { ALL_CAPABILITIES } from './permissions';
import { HELP_CATEGORIES, helpForPath, OLD_HELP_ANCHORS, SCREEN_HELP } from './help';

/**
 * Keeps the help centre honest: every screen word an article quotes must
 * exist in the source. Rename a button and this fails until the article is
 * updated, so the manual can't fall behind the product again.
 */

const ROOT = process.cwd();
const walk = (dir: string): string[] => readdirSync(dir).flatMap((f) => {
  const p = path.join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

/** Straight quotes, single spaces, no HTML entities: how both sides are compared. */
const norm = (s: string) => s.replace(/&apos;/g, "'").replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();

/** Every string the source can put on screen; `*` stands for a filled-in value. */
function screenStrings(): Set<string> {
  const out = new Set<string>();
  const add = (s: string) => { const n = norm(s); if (n.length > 1) out.add(n); };
  const files = walk(path.join(ROOT, 'src')).filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f) && !/domain\/help\.ts$|\/app\/help\/|lib\/help\//.test(f));
  for (const f of files) {
    const visit = (n: ts.Node): void => {
      if (ts.isImportDeclaration(n)) return;
      if (ts.isJsxText(n) || ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) add(n.text);
      else if (ts.isTemplateExpression(n)) add(n.head.text + n.templateSpans.map((s) => `*${s.literal.text}`).join(''));
      ts.forEachChild(n, visit);
    };
    visit(ts.createSourceFile(f, readFileSync(f, 'utf8'), ts.ScriptTarget.Latest, true, f.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS));
  }
  return out;
}

const strings = screenStrings();
const patterns = [...strings].filter((s) => s.includes('*') && s.replace(/\*/g, '').trim().length > 3).map((s) => new RegExp(`^${s.split('*').map((x) => x.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.+')}$`));

function onScreen(label: string): boolean {
  const l = norm(label);
  // "+ New patient" and "Bill them →": the sign is drawn apart from the words.
  const forms = [l, l.replace(/^\+ /, ''), l.replace(/ →$/, ''), l.replace(/\.$/, '')];
  return forms.some((f) => strings.has(f)) || patterns.some((p) => p.test(l)) || (l.includes(' → ') && l.split(' → ').every(onScreen));
}

/** Words drawn in several pieces, checked piece by piece. Keep this short. */
const PIECES: Record<string, string[]> = {
  "Allow the doctor's name in appointment messages": ["Allow the doctor's name in appointment messages ("],
};

const articles = allArticles();
const slugs = new Set(articles.map((a) => a.slug));

describe('help articles', () => {
  it('the compiled copy matches the files (if not, run: npm run help:build)', () => {
    expect(readFileSync(path.join(ROOT, 'src/lib/help/articles.generated.ts'), 'utf8') === generatedSource(loadArticles(ROOT))).toBe(true);
  });

  it('there are at least 35, each in a known category with its own order', () => {
    expect(articles.length).toBeGreaterThanOrEqual(35);
    for (const c of HELP_CATEGORIES) {
      const orders = articles.filter((a) => a.category === c.id).map((a) => a.order).sort((x, y) => x - y);
      expect(orders, c.id).toEqual(orders.map((_, i) => i + 1));
      expect(orders.length, c.id).toBeGreaterThan(0);
    }
    expect(articles.filter((a) => !HELP_CATEGORIES.some((c) => c.id === a.category)).map((a) => a.slug)).toEqual([]);
  });

  it.each(articles.map((a) => [a.slug, a] as const))('%s: every bold word is on a real screen', (_slug, a) => {
    const bold = a.blocks.flatMap(blockTexts).flatMap(parseInline).filter((i) => i.t === 'ui').map((i) => i.text);
    const missing = bold.filter((b) => !(PIECES[norm(b)]?.every((p) => strings.has(norm(p))) || onScreen(b)));
    expect([...new Set(missing)]).toEqual([]);
  });

  it.each(articles.map((a) => [a.slug, a] as const))('%s: links, pictures and roles exist', (_slug, a) => {
    for (const i of a.blocks.flatMap(blockTexts).flatMap(parseInline)) {
      if (i.t !== 'link') continue;
      const [slug, hash] = i.href.split('#');
      expect(slugs, i.href).toContain(slug);
      if (hash) expect(articles.find((x) => x.slug === slug)!.blocks.some((b) => b.t === 'h2' && b.id === hash), i.href).toBe(true);
    }
    for (const r of a.related) expect(slugs).toContain(r);
    expect(a.related).not.toContain(a.slug);
    for (const b of a.blocks) if (b.t === 'img') expect(existsSync(path.join(ROOT, 'public/help/img', b.src)), b.src).toBe(true);
    for (const c of a.can) expect(ALL_CAPABILITIES).toContain(c);
    // Unparsed markup would show as stray symbols.
    for (const t of a.blocks.flatMap(blockTexts).flatMap(parseInline)) if (t.t === 'text') expect(t.text).not.toMatch(/\*\*|\]\(|^#/);
  });

  it('says nothing internal: these pages are public', () => {
    const all = articles.map((a) => readFileSync(path.join(ROOT, 'src/content/help', `${a.slug}.md`), 'utf8')).join('\n');
    expect(all).not.toMatch(/github|supabase|vercel|postgres|LET-\d|ADR-\d|anshul|kshitij|vij\b/i);
    expect(all).not.toMatch(/\b[6-9]\d{9}\b/);
  });

  it('names who can do it from the rules the app enforces', () => {
    const who = (slug: string) => whoCan(articles.find((a) => a.slug === slug)!);
    expect(who('team-and-roles')).toBe('Owner only');
    expect(who('close-the-day')).toBe('The owner, branch managers and the front desk');
    expect(who('prescriptions')).toBe('The owner and doctors');
  });
});

describe('the ? on each screen', () => {
  const pages = walk(path.join(ROOT, 'src/app/(app)')).filter((f) => f.endsWith('/page.tsx')).map((f) => f.slice(path.join(ROOT, 'src/app/(app)').length, -'/page.tsx'.length) || '/');
  it.each(pages)('%s opens an article', (p) => {
    const slug = helpForPath(p.replace(/\[id\]/g, '0b7e'));
    expect(slug, `Add ${p} to SCREEN_HELP`).not.toBeNull();
    expect(slugs).toContain(slug);
  });
  it('picks the closest match', () => {
    expect(helpForPath('/')).toBe('dashboard');
    expect(helpForPath('/patients/new')).toBe('register-a-patient');
    expect(helpForPath('/patients/abc/edit')).toBe('find-and-edit-patients');
    expect(helpForPath('/invoices/abc/print')).toBe('print-and-share');
    expect(helpForPath('/nowhere')).toBeNull();
  });
  it('old anchors and screen links all land', () => {
    for (const s of [...Object.values(SCREEN_HELP), ...Object.values(OLD_HELP_ANCHORS)]) expect(slugs).toContain(s);
  });
});

describe('help search', () => {
  const index = searchIndex();
  const first = (q: string) => searchHelp(index, q)[0]?.slug;
  it.each([
    ['cancel a bill', 'cancel-a-bill-or-payment'],
    ['refund', 'not-yet'],
    ['forgot password', 'sign-in'],
    ['how do I close the day', 'close-the-day'],
    ['split payment', 'take-a-payment'],
    ['qr code', 'upi-scan-to-pay'],
    ['add user', 'team-and-roles'],
    ['import from excel', 'bring-your-data'],
    ['quotation', 'treatment-plans'],
    ['Not sent: check the internet', 'on-screen-messages'],
    ['google calendar', 'doctors-and-hours'],
    ['hindi', 'set-up-reminders'],
    ['no-show', 'change-an-appointment'],
  ])('“%s” finds %s first', (q, slug) => expect(first(q)).toBe(slug));
  it('needs every word, ignores filler, and finds nothing for nonsense', () => {
    expect(searchHelp(index, 'the')).toEqual([]);
    expect(searchHelp(index, 'cancel zzzz')).toEqual([]);
    expect(searchHelp(index, '')).toEqual([]);
  });
});

describe('article format', () => {
  it('refuses a file without its header', () => {
    expect(() => parseArticle('# Hello')).toThrow('header');
    expect(() => parseArticle('---\ntitle: X\n---\nbody')).toThrow('category');
  });
  it('reads each kind of block and never passes HTML through as markup', () => {
    const { blocks } = parseArticle('---\ntitle: T\ncategory: help\norder: 1\nsummary: S\nwho: All\n---\nHi <b>x</b>\n\n1. one\n2. two\n\n>! careful\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\n![Pic](a-b.webp)\n## Next step');
    expect(blocks.map((b) => b.t)).toEqual(['p', 'ol', 'warn', 'table', 'img', 'h2']);
    expect(blocks[0]).toEqual({ t: 'p', text: 'Hi <b>x</b>' });
    expect(blocks[5]).toEqual({ t: 'h2', text: 'Next step', id: 'next-step' });
  });
});
