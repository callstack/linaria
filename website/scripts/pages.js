// The list of the site's pages and the HTML around each of them. The build and
// the dev server both use it.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { REPO_ROOT, SITE_ORIGIN } from './site.js';

/** @typedef {import('../src/types').Page} Page */
/** @typedef {import('../src/types').View} View */

/** @type {Record<string, string>} */
const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

/** @param {string} text */
const escapeHtml = (text) => text.replace(/[&<>"]/g, (char) => ENTITIES[char]);

/** @returns {Promise<string>} */
const readVersion = async () => {
  const manifest = join(REPO_ROOT, 'packages', 'core', 'package.json');
  return JSON.parse(await readFile(manifest, 'utf8')).version;
};

/** @returns {Promise<Page[]>} */
export const loadPages = async () => {
  const version = await readVersion();
  return [
    {
      path: '/',
      file: 'index.html',
      title: 'Linaria — zero-runtime CSS in JS',
      description:
        'Linaria extracts the styles you write next to your components into CSS files at build time. Values that change at runtime become CSS variables, so the browser never computes a style in JavaScript.',
      view: { kind: 'landing', version, samples: [] },
    },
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
