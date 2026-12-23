import { HELP_CATEGORIES } from '@/domain/help';
import { ARTICLES } from './articles.generated';
import type { Article } from './load';
import { blockTexts, plain } from './parse';
import type { SearchEntry } from './search';

/**
 * The articles, compiled into the code by `npm run help:build`. They are not
 * read from disk here on purpose: nearly every save in the app calls
 * revalidatePath('/', 'layout'), which also clears the help pages, and the
 * next visitor's page is then rebuilt on the server, where the .md files and
 * pictures don't exist. Never import a service here: these pages are public.
 */
export type { Article };

export const allArticles = (): Article[] => ARTICLES;

export function getArticle(slug: string): Article | null {
  return allArticles().find((a) => a.slug === slug) ?? null;
}

export function articlesByCategory(): { id: string; title: string; sub: string; articles: Article[] }[] {
  return HELP_CATEGORIES.map((c) => ({ ...c, articles: allArticles().filter((a) => a.category === c.id).sort((a, b) => a.order - b.order) }));
}

export function searchIndex(): SearchEntry[] {
  return allArticles().map((a) => ({
    slug: a.slug,
    title: a.title,
    category: HELP_CATEGORIES.find((c) => c.id === a.category)?.title ?? '',
    summary: a.summary,
    keywords: a.keywords.join(' '),
    headings: a.blocks.flatMap((b) => (b.t === 'h2' ? [{ id: b.id, text: b.text }] : [])),
    body: a.blocks.flatMap(blockTexts).map(plain).join(' '),
  }));
}
