import assert from 'node:assert/strict';
import { test } from 'node:test';

import { renderLlms, renderSitemap } from '../meta.js';

test('the sitemap lists pages by their address', () => {
  const xml = renderSitemap([
    { path: '/', file: 'index.html' },
    { path: '/docs/basics/', file: 'docs/basics/index.html' },
    { path: '/404.html', file: '404.html' },
  ]);
  assert.match(xml, /<loc>https:\/\/linaria\.dev\/<\/loc>/);
  assert.match(xml, /<loc>https:\/\/linaria\.dev\/docs\/basics\/<\/loc>/);
  assert.doesNotMatch(xml, /404/);
});

test('the sitemap escapes the addresses', () => {
  const xml = renderSitemap([{ path: '/a&b<c>/', file: 'a/index.html' }]);
  assert.match(xml, /<loc>https:\/\/linaria\.dev\/a&amp;b&lt;c&gt;\/<\/loc>/);
});

test('llms.txt lists the documents by group', () => {
  const text = renderLlms([
    {
      group: 'Styling',
      label: 'Basics',
      path: '/docs/basics/',
      description: 'The syntax.',
    },
  ]);
  assert.match(text, /^# Linaria\n/);
  assert.match(
    text,
    /## Styling\n- \[Basics\]\(https:\/\/linaria\.dev\/docs\/basics\/\): The syntax\./
  );
});

test('llms.txt names each group once, in the order of the documents', () => {
  const doc = { path: '/docs/', description: 'Text.' };
  const text = renderLlms([
    { ...doc, group: 'Tooling', label: 'One' },
    { ...doc, group: 'Tooling', label: 'Two' },
    { ...doc, group: 'More', label: 'Three' },
  ]);
  assert.equal(
    text,
    `# Linaria

> Zero-runtime CSS in JS: styles are extracted to CSS files at build time.

## Tooling
- [One](https://linaria.dev/docs/): Text.
- [Two](https://linaria.dev/docs/): Text.

## More
- [Three](https://linaria.dev/docs/): Text.
`
  );
});
