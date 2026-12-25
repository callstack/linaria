import assert from 'node:assert/strict';
import { test } from 'node:test';

import { renderPage } from '../pages.js';

test('renderPage escapes the title and the description', () => {
  /** @type {import('../../src/types').Page} */
  const page = {
    path: '/',
    file: 'index.html',
    title: 'A & B <x>',
    description: 'say "hi"',
    view: { kind: 'not-found', version: '0' },
  };
  const html = renderPage(
    page,
    '<head><!--head--></head><body><!--body--></body>',
    () => '<p>ok</p>'
  );
  assert.match(html, /<title>A &amp; B &lt;x&gt;<\/title>/);
  assert.match(html, /content="say &quot;hi&quot;"/);
  assert.match(html, /<link rel="canonical" href="https:\/\/linaria\.dev\/">/);
  assert.match(html, /<body><p>ok<\/p><\/body>/);
});

test('renderPage writes the social tags, escaped', () => {
  /** @type {import('../../src/types').Page} */
  const page = {
    path: '/a&b/',
    file: 'a/index.html',
    title: 'A & B <x> "y"',
    description: 'say "hi" & <go>',
    view: { kind: 'not-found', version: '0' },
  };
  const html = renderPage(page, '<!--head--><!--body-->', () => '');
  for (const tag of [
    '<meta property="og:title" content="A &amp; B &lt;x&gt; &quot;y&quot;">',
    '<meta property="og:description" content="say &quot;hi&quot; &amp; &lt;go&gt;">',
    '<meta property="og:url" content="https://linaria.dev/a&amp;b/">',
    '<meta property="og:image" content="https://linaria.dev/og.png">',
    '<meta name="twitter:card" content="summary_large_image">',
  ]) {
    assert.ok(html.includes(tag), `${tag} is not in:\n${html}`);
  }
});

test('only the page of a missing address is kept out of search engines', () => {
  const page = { path: '/', file: 'index.html', title: 'T', description: 'D' };
  /** @param {import('../../src/types').View} view */
  const head = (view) =>
    renderPage({ ...page, view }, '<!--head--><!--body-->', () => '');
  const noindex = /<meta name="robots" content="noindex">/;
  assert.match(head({ kind: 'not-found', version: '0' }), noindex);
  assert.doesNotMatch(
    head({ kind: 'landing', version: '0', samples: [] }),
    noindex
  );
});

test('a template without one of its marks is an error', () => {
  /** @type {import('../../src/types').Page} */
  const page = {
    path: '/',
    file: 'index.html',
    title: 'T',
    description: 'D',
    view: { kind: 'not-found', version: '0' },
  };
  assert.throws(() => renderPage(page, '<!--head-->', () => ''), /<!--body-->/);
  assert.throws(() => renderPage(page, '<!--body-->', () => ''), /<!--head-->/);
});
