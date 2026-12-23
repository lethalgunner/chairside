import { writeFileSync } from 'node:fs';
import { generatedSource, loadArticles } from '../src/lib/help/load';

/** Compiles the help articles into the code (see src/lib/help/content.ts for why). */
const articles = loadArticles();
writeFileSync('src/lib/help/articles.generated.ts', generatedSource(articles));
console.log(`${articles.length} help articles built.`);
