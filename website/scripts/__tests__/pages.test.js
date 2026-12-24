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
