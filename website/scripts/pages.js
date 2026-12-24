// The list of the site's pages and the HTML around each of them. The build and
// the dev server both use it.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { DOC_GROUPS } from './docs-manifest.js';
import { loadDocs } from './docs.js';
import { escapeHtml } from './escape-html.js';
import { compileSamples } from './samples.js';
import { REPO_ROOT, REPO_URL, SITE_ORIGIN } from './site.js';

/** @typedef {import('../src/types').Doc} Doc */
/** @typedef {import('../src/types').Page} Page */
/** @typedef {import('../src/types').View} View */

/** @returns {Promise<string>} */
const readVersion = async () => {
  const manifest = join(REPO_ROOT, 'packages', 'core', 'package.json');
  return JSON.parse(await readFile(manifest, 'utf8')).version;
};

/**
 * @param {Doc} doc
 * @param {Doc[]} docs
 * @param {string} version
 * @returns {Page}
 */
const docPage = (doc, docs, version) => ({
  path: doc.path,
  file: `${doc.path.slice(1)}index.html`,
  title: `${doc.title} · Linaria`,
  description: doc.description,
  view: {
    kind: 'doc',
    version,
    doc,
    groups: DOC_GROUPS.map(({ title }) => ({
      title,
      items: docs
        .filter(({ group }) => group === title)
        .map(({ path, label }) => ({
          path,
          label,
          current: path === doc.path,
        })),
    })),
    editUrl: `${REPO_URL}/edit/master/docs/${doc.file}`,
  },
});

/** @returns {Promise<Page[]>} */
export const loadPages = async () => {
  const version = await readVersion();
  const docs = await loadDocs();
  return [
    {
      path: '/',
      file: 'index.html',
      title: 'Linaria — zero-runtime CSS in JS',
      description:
        'Linaria extracts the styles you write next to your components into CSS files at build time. Values that change at runtime become CSS variables, so the browser never computes a style in JavaScript.',
      view: { kind: 'landing', version, samples: await compileSamples() },
    },
    ...docs.map((doc) => docPage(doc, docs, version)),
    {
      path: '/404.html',
      file: '404.html',
      title: 'Page not found · Linaria',
      description: 'Page not found',
      view: { kind: 'not-found', version },
    },
  ];
};

/**
 * @param {Page} page
 * @param {string} template `index.html` with the marks `<!--head-->` and `<!--body-->`
 * @param {(view: View) => string} render
 */
export const renderPage = (page, template, render) => {
  const head = [
    `<title>${escapeHtml(page.title)}</title>`,
    `<meta name="description" content="${escapeHtml(page.description)}">`,
    `<link rel="canonical" href="${escapeHtml(SITE_ORIGIN + page.path)}">`,
  ].join('\n    ');
  // Replacer functions: in a string, `$&` and the like would be special.
  return template
    .replace('<!--head-->', () => head)
    .replace('<!--body-->', () => render(page.view));
};
