// What machines read about the site as a whole.
import { escapeHtml } from './escape-html.js';
import { SITE_ORIGIN } from './site.js';

/** @typedef {import('../src/types').Doc} Doc */
/** @typedef {import('../src/types').Page} Page */

/**
 * The sitemap: every page but the one of a missing address.
 *
 * @param {Pick<Page, 'path' | 'file'>[]} pages
 */
export const renderSitemap = (pages) => {
  const urls = pages
    .filter(({ file }) => file !== '404.html')
    .map(
      ({ path }) =>
        `  <url><loc>${escapeHtml(SITE_ORIGIN + path)}</loc></url>\n`
    );
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('')}</urlset>
`;
};

/**
 * The list of the documents for language models, https://llmstxt.org.
 *
 * @param {Pick<Doc, 'group' | 'label' | 'path' | 'description'>[]} docs
 */
export const renderLlms = (docs) => {
  const groups = [...new Set(docs.map(({ group }) => group))].map((title) => {
    const lines = docs
      .filter(({ group }) => group === title)
      .map(
        ({ label, path, description }) =>
          `- [${label}](${SITE_ORIGIN}${path}): ${description}\n`
      );
    return `\n## ${title}\n${lines.join('')}`;
  });
  return `# Linaria

> Zero-runtime CSS in JS: styles are extracted to CSS files at build time.
${groups.join('')}`;
};
