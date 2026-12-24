// Reads website/dist, so the build must run first (turbo.json does it).
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

import { search } from '../../src/client/search-core.js';
import { STORAGE_KEY } from '../../src/client/theme-core.js';

const DIST = resolve(dirname(fileURLToPath(import.meta.url)), '../../dist');

/** @param {string} file */
const read = (file) => readFileSync(join(DIST, file), 'utf8');

/** @param {string} file */
const exists = (file) => existsSync(join(DIST, file));

/**
 * The sources of every script a page loads: `<script src>` and modulepreload.
 * @param {string} html
 */
const scriptsOf = (html) =>
  [...html.matchAll(/<(?:script|link)\b[^>]*>/g)]
    .map(([tag]) => tag)
    .filter((tag) => tag.startsWith('<script') || /modulepreload/.test(tag))
    .flatMap((tag) => /\b(?:src|href)="([^"]+)"/.exec(tag)?.[1] ?? [])
    .map(read);

/** @param {string} folder */
const allJsIn = (folder) =>
  readdirSync(join(DIST, folder))
    .filter((file) => file.endsWith('.js'))
    .map((file) => read(join(folder, file)));

/**
 * The pages under a folder of dist, as paths from dist with `/`.
 * @param {string} folder
 */
const htmlFilesUnder = (folder) =>
  readdirSync(join(DIST, folder), { recursive: true })
    .map((file) => join(folder, String(file)).replaceAll('\\', '/'))
    .filter((file) => file.endsWith('.html'));

/** @param {string[]} sources */
const gzipSize = (sources) =>
  sources.reduce((sum, source) => sum + gzipSync(source).length, 0);

test('the output has what GitHub Pages needs', () => {
  assert.equal(read('CNAME').trim(), 'linaria.dev');
  assert.ok(exists('.nojekyll'));
  assert.ok(exists('404.html'));
  assert.ok(!exists('.ssr'));
});

test('the landing page is static HTML with a stylesheet', () => {
  const html = read('index.html');
  assert.match(html, /<h1/);
  assert.match(html, /<link rel="stylesheet"[^>]+href="\/assets\/[^"]+\.css"/);
});

test('every page sets the saved theme before the stylesheet', () => {
  for (const file of ['index.html', '404.html']) {
    const html = read(file);
    const script = html.indexOf(`localStorage.getItem('${STORAGE_KEY}')`);
    assert.ok(script > 0);
    assert.ok(script < html.indexOf('<link rel="stylesheet"'));
  }
});

test('no framework reaches the browser, and the scripts stay under 10 KB gzip', () => {
  const scripts = scriptsOf(read('index.html'));
  assert.ok(gzipSize(scripts) <= 10 * 1024);
  for (const js of allJsIn('assets')) {
    assert.doesNotMatch(js, /__SECRET_INTERNALS_DO_NOT_USE/);
  }
});

test('every document has its page', () => {
  for (const path of [
    'docs',
    'docs/basics',
    'docs/bundlers-integration',
    'docs/migration-guide',
    'docs/feature-flags',
  ])
    assert.equal(
      (read(`${path}/index.html`).match(/<h1/g) ?? []).length,
      1,
      path
    );
  assert.equal(htmlFilesUnder('docs').length, 16);
});

test('a documentation page has its menu, its contents and its edit link', () => {
  const html = read('docs/basics/index.html');
  assert.match(html, /aria-current="page"[^>]*>Basics</);
  assert.match(
    html,
    /href="https:\/\/github\.com\/callstack\/linaria\/edit\/master\/docs\/BASICS\.md"/
  );
  assert.match(html, /On this page/);
});

test('titles and descriptions are present and titles differ', () => {
  const pages = htmlFilesUnder('.').filter((file) => file !== '404.html');
  const titles = pages.map(
    (file) => read(file).match(/<title>(.*?)<\/title>/)[1]
  );
  assert.equal(new Set(titles).size, titles.length);
  for (const file of pages)
    assert.match(read(file), /<meta name="description" content="[^"]+">/);
});

test('without JavaScript the menu opens as a part of the page', () => {
  const html = read('docs/basics/index.html');
  const link = /<a\b[^>]*data-drawer-open[^>]*>/.exec(html)?.[0] ?? '';
  const drawer = /<dialog\b[^>]*data-drawer=[^>]*>/.exec(html)?.[0] ?? '';
  assert.match(link, /href="#docs-menu"/);
  assert.match(drawer, /id="docs-menu"/);
  assert.match(drawer, / open=""/);
});

test('without JavaScript the controls that need it are hidden', () => {
  for (const file of ['index.html', 'docs/basics/index.html']) {
    const html = read(file);
    assert.match(
      html,
      /<noscript><style>\[data-needs-js\]\{display:none!important\}<\/style><\/noscript>/
    );
    const buttons = html.match(/<button\b[^>]*>/g) ?? [];
    assert.ok(
      buttons.some((button) => button.includes('data-copy')),
      file
    );
    for (const button of buttons) {
      assert.match(button, /data-needs-js/, file);
    }
  }
});

test('the demo is on the landing page, first tab open', () => {
  const html = read('index.html');
  assert.equal((html.match(/role="tabpanel"/g) ?? []).length, 3);
  assert.equal((html.match(/role="tabpanel"[^>]*\shidden/g) ?? []).length, 2);
});

test('without JavaScript the strip of tabs is hidden and the first panel stays', () => {
  const html = read('index.html');
  assert.match(html, /<div\b[^>]*role="tablist"[^>]*data-needs-js/);
  const [first] = html.match(/<div\b[^>]*role="tabpanel"[^>]*>/g) ?? [];
  assert.doesNotMatch(first, /\shidden/);
});

test('the search index covers the documentation', () => {
  const index = JSON.parse(read('search-index.json'));
  assert.ok(index.length > 50);
  for (const entry of index) assert.match(entry.url, /^\/docs\//);
});

test('search finds a name deep in a long section', () => {
  const index = JSON.parse(read('search-index.json'));
  assert.equal(
    search(index, 'classNameSlug')[0].url,
    '/docs/configuration/#options'
  );
});

test('every page has the search dialog, closed', () => {
  for (const file of htmlFilesUnder('.')) {
    const [dialog, ...rest] =
      read(file).match(/<dialog\b[^>]*data-search=[^>]*>/g) ?? [];
    assert.ok(dialog, file);
    assert.equal(rest.length, 0, file);
    assert.doesNotMatch(dialog, /\sopen/, file);
  }
});

test('sitemap and llms.txt cover every page', () => {
  assert.equal((read('sitemap.xml').match(/<loc>/g) ?? []).length, 17);
  assert.equal((read('llms.txt').match(/^- \[/gm) ?? []).length, 16);
  assert.match(read('404.html'), /noindex/);
});

test('the icon and the social image that the pages name exist', () => {
  for (const file of htmlFilesUnder('.')) {
    const html = read(file);
    assert.match(html, /<link rel="icon"[^>]+href="\/favicon\.svg"/, file);
    assert.match(html, /content="https:\/\/linaria\.dev\/og\.png"/, file);
  }
  assert.ok(exists('favicon.svg'));
  const png = readFileSync(join(DIST, 'og.png'));
  // The size in the header of the PNG
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
});
