// Reads website/dist, so the build must run first (turbo.json does it).
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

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
