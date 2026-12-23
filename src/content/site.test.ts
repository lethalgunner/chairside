import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { FEATURES, SITE, siteIndexed, siteUrl } from './site';

const dir = path.resolve(__dirname, '../app/(site)');
const files = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(d, e.name)) : /\.tsx$/.test(e.name) ? [path.join(d, e.name)] : []));
const pages = files(dir).map((f) => ({ f: path.relative(dir, f), text: readFileSync(f, 'utf8') }));

describe('the website', () => {
  it('claims nothing without a help article that explains it', () => {
    const articles = readdirSync(path.resolve(__dirname, 'help')).map((f) => f.replace(/\.md$/, ''));
    for (const g of FEATURES) for (const i of g.items) expect(articles, i.name).toContain(i.help);
  });
  it('never sells what isn’t built, or numbers nobody measured', () => {
    const banned = /\bAI\b|\bvoice\b|dictat|hinglish|payouts?|tally export|most popular|trusted by|\d+\+ clinics|guarantee|HIPAA|ISO 27001 certified|bank-grade|military|fully compliant/i;
    for (const p of pages) expect(p.text.match(banned)?.[0], p.f).toBeUndefined();
  });
  it('shows no real clinic or person', () => {
    for (const p of pages) expect(p.text, p.f).not.toMatch(/Anshul|\bVij\b|Kshitij|LET-\d/);
  });
  it('says the WhatsApp plan isn’t on sale', () => {
    const pricing = pages.find((p) => p.f.startsWith('pricing'))!.text;
    expect(pricing).toContain('Planned, not on sale yet');
    expect(SITE.pricePerBranchYear).toBe(10_000);
  });
  it('stays out of search engines until it has its own address', () => {
    expect(siteIndexed({} as NodeJS.ProcessEnv)).toBe(false);
    expect(siteUrl({ SITE_HOST: 'chairside.example' } as unknown as NodeJS.ProcessEnv)).toBe('https://chairside.example');
  });
});
