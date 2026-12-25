// Writes every page, the search index, the sitemap and llms.txt into dist/. Runs
// after the client build, which leaves the template there, and the SSR build,
// which leaves the renderer in dist/.ssr.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

import { loadDocs } from './docs.js';
import { renderLlms, renderSitemap } from './meta.js';
import { loadPages, renderPage } from './pages.js';
import { buildSearchIndex } from './search-index.js';
import { DIST_DIR } from './site.js';

const SSR_DIR = join(DIST_DIR, '.ssr');

const { render } = await import(
  pathToFileURL(join(SSR_DIR, 'entry-prerender.js')).href
);
const template = await readFile(join(DIST_DIR, 'index.html'), 'utf8');
const docs = await loadDocs();
const pages = await loadPages(docs);

await Promise.all(
  pages.map(async (page) => {
    const file = join(DIST_DIR, page.file);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, renderPage(page, template, render));
  })
);
await writeFile(
  join(DIST_DIR, 'search-index.json'),
  JSON.stringify(buildSearchIndex(docs))
);
await writeFile(join(DIST_DIR, 'sitemap.xml'), renderSitemap(pages));
await writeFile(join(DIST_DIR, 'llms.txt'), renderLlms(docs));
await rm(SSR_DIR, { recursive: true, force: true });

console.log(`pages: ${pages.length} written`);
