// Reads website/dist, so the build must run first (turbo.json does it).
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

import { STORAGE_KEY } from '../../src/client/theme-core.js';
import { DOC_GROUPS, docPath } from '../docs-manifest.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const DIST = resolve(HERE, '../../dist');
const CLIENT = resolve(HERE, '../../src/client');
const DOC_PATHS = DOC_GROUPS.flatMap(({ docs }) =>
  docs.map(({ file }) => docPath(file))
);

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
  for (const file of htmlFilesUnder('.')) {
    const html = read(file);
    const script = html.indexOf(`localStorage.getItem('${STORAGE_KEY}')`);
    assert.ok(script > 0, file);
    assert.ok(script < html.indexOf('<link rel="stylesheet"'), file);
  }
});

test('no framework reaches the browser, and the scripts stay under 10 KB gzip', () => {
  for (const file of htmlFilesUnder('.')) {
    const scripts = scriptsOf(read(file));
    assert.ok(scripts.length > 0, `${file} has no script`);
    assert.ok(gzipSize(scripts) <= 10 * 1024, file);
  }
  for (const js of allJsIn('assets')) {
    assert.doesNotMatch(js, /__SECRET_INTERNALS_DO_NOT_USE/);
  }
});

test('every document has its page', () => {
  for (const path of DOC_PATHS) {
    const headings = read(`${path}index.html`).match(/<h1/g) ?? [];
    assert.equal(headings.length, 1, path);
  }
  assert.equal(htmlFilesUnder('docs').length, DOC_PATHS.length);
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

test('every page begins with a link to its content', () => {
  for (const file of htmlFilesUnder('.')) {
    const html = read(file);
    const [, id] =
      /<body>\s*<a\b[^>]*href="#([^"]+)"[^>]*>Skip to content<\/a>/.exec(
        html
      ) ?? [];
    assert.ok(id, file);
    const targets = html.match(
      new RegExp(`<\\w+\\b[^>]*\\sid="${id}"[^>]*>`, 'g')
    );
    assert.equal(targets?.length, 1, file);
    // The menu of the docs lies between the header and the article
    const tag = file.startsWith('docs/') ? 'article' : 'main';
    assert.match(targets[0], new RegExp(`^<${tag}\\b`), file);
    assert.match(targets[0], /\stabindex="-1"/, file);
  }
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

test('every page has the search dialog, closed', () => {
  for (const file of htmlFilesUnder('.')) {
    const [dialog, ...rest] =
      read(file).match(/<dialog\b[^>]*data-search=[^>]*>/g) ?? [];
    assert.ok(dialog, file);
    assert.equal(rest.length, 0, file);
    assert.doesNotMatch(dialog, /\sopen/, file);
  }
});

test('the key hint is left to the script, which knows the platform', () => {
  for (const file of htmlFilesUnder('.')) {
    assert.match(read(file), /<kbd><\/kbd>/, file);
  }
});

test('sitemap and llms.txt cover every page', () => {
  const addresses = read('sitemap.xml').match(/<loc>/g) ?? [];
  assert.equal(addresses.length, DOC_PATHS.length + 1); // and the landing page
  const documents = read('llms.txt').match(/^- \[/gm) ?? [];
  assert.equal(documents.length, DOC_PATHS.length);
  assert.match(read('404.html'), /noindex/);
});

test('every hook that the client scripts look for is in the pages', () => {
  const hooks = new Set(
    readdirSync(CLIENT)
      .map((file) => readFileSync(join(CLIENT, file), 'utf8'))
      .flatMap((source) =>
        // The selectors, as in `[data-copy]`
        Array.from(source.matchAll(/'\[(data-[\w-]+)/g), ([, hook]) => hook)
      )
  );
  assert.ok(hooks.size > 0);
  const tags = htmlFilesUnder('.').flatMap(
    (file) => read(file).match(/<[a-z][^>]*\sdata-[^>]*>/g) ?? []
  );
  for (const hook of hooks) {
    const attribute = new RegExp(`\\s${hook}[=\\s>]`);
    assert.ok(
      tags.some((tag) => attribute.test(tag)),
      `no page has ${hook}`
    );
  }
});

/**
 * The size in the header of a PNG.
 * @param {Buffer} png
 */
const sizeOf = (png) => [png.readUInt32BE(16), png.readUInt32BE(20)];

test('the icons and the social image that the pages name exist', () => {
  for (const file of htmlFilesUnder('.')) {
    const html = read(file);
    assert.match(
      html,
      /<link rel="icon" href="\/favicon\.ico" sizes="32x32"[^>]*>\s*<link rel="icon" href="\/favicon\.svg" type="image\/svg\+xml"[^>]*>\s*<link rel="apple-touch-icon" href="\/apple-touch-icon\.png"/,
      file
    );
    assert.match(html, /content="https:\/\/linaria\.dev\/og\.png"/, file);
  }
  assert.ok(exists('favicon.svg'));
  const ico = readFileSync(join(DIST, 'favicon.ico'));
  assert.deepEqual([...ico.subarray(0, 4)], [0, 0, 1, 0]);
  const touchIcon = readFileSync(join(DIST, 'apple-touch-icon.png'));
  assert.deepEqual(sizeOf(touchIcon), [180, 180]);
  assert.deepEqual(sizeOf(readFileSync(join(DIST, 'og.png'))), [1200, 630]);
});
