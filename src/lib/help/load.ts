import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { parseArticle, type ArticleMeta, type Block } from './parse';
import { webpSize } from './webp';

/** Build tools and tests only: reads the articles and picture sizes from disk. Pages use articles.generated.ts. */
export interface Article extends ArticleMeta {
  slug: string;
  blocks: Block[];
}

export function loadArticles(root = process.cwd()): Article[] {
  const dir = path.join(root, 'src/content/help');
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((f) => {
      try {
        const { meta, blocks } = parseArticle(readFileSync(path.join(dir, f), 'utf8'));
        for (const b of blocks) if (b.t === 'img') Object.assign(b, webpSize(readFileSync(path.join(root, 'public/help/img', b.src))));
        return { slug: f.slice(0, -3), ...meta, blocks };
      } catch (e) {
        throw new Error(`${f}: ${(e as Error).message}`);
      }
    });
}

export function generatedSource(articles: Article[]): string {
  return `// Made by \`npm run help:build\` from src/content/help/*.md. Don't edit by hand.\nimport type { Article } from './load';\n\nexport const ARTICLES: Article[] = ${JSON.stringify(articles, null, 1)};\n`;
}
