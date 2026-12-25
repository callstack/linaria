import assert from 'node:assert/strict';
import { test } from 'node:test';

import { docPath } from '../docs-manifest.js';
import { resolveImage, resolveLink } from '../links.js';

const index = {
  ids: (file) =>
    ({
      'FEATURE_FLAGS.md': ['feature-flags'],
      'BUNDLERS_INTEGRATION.md': ['rollup', 'vite', 'rollup-1'],
      '../README.md': ['setup'],
    })[file] ?? [],
  exists: (path) =>
    [
      'README.md',
      'examples/vite',
      'docs/BASICS.md',
      'packages/core/src/css.ts',
      'website/assets/logo.svg',
    ].includes(path),
  isDirectory: (path) => path === 'examples/vite',
};
const ok = (href, from = 'CONFIGURATION.md') =>
  resolveLink(href, from, index).href;
const bad = (href, from = 'CONFIGURATION.md') =>
  resolveLink(href, from, index).error;

test('paths', () => {
  assert.equal(docPath('GETTING_STARTED.md'), '/docs/');
  assert.equal(
    docPath('BUNDLERS_INTEGRATION.md'),
    '/docs/bundlers-integration/'
  );
});

test('links between documents become links between pages', () => {
  assert.equal(ok('./HOW_IT_WORKS.md'), '/docs/how-it-works/');
  assert.equal(ok('/docs/CONFIGURATION.md'), '/docs/configuration/');
  assert.equal(
    ok('./FEATURE_FLAGS.md#feature-flags'),
    '/docs/feature-flags/#feature-flags'
  );
});

test('anchors are matched without regard to case', () => {
  assert.equal(ok('#Rollup', 'BUNDLERS_INTEGRATION.md'), '#rollup');
  assert.equal(ok('#Rollup-1', 'BUNDLERS_INTEGRATION.md'), '#rollup-1');
});

test('other targets in the repository become links to GitHub', () => {
  assert.equal(
    ok('../README.md'),
    'https://github.com/callstack/linaria/blob/master/README.md'
  );
  assert.equal(
    ok('../examples/vite'),
    'https://github.com/callstack/linaria/tree/master/examples/vite'
  );
  assert.equal(ok('https://stylelint.io/'), 'https://stylelint.io/');
});

test('what does not resolve is an error', () => {
  assert.ok(bad('./FEATURE_FLAGS.md##feature-flags'));
  assert.ok(bad('./FEATURE_FLAGS.md#nope'));
  assert.ok(bad('../examples/Preact'));
  assert.ok(bad('./NOPE.md'));
});

test('anchors outside docs/ are checked too', () => {
  assert.equal(
    ok('../README.md#Setup'),
    'https://github.com/callstack/linaria/blob/master/README.md#setup'
  );
  assert.ok(bad('../README.md#nope'));
  assert.ok(bad('../examples/vite#nope'));
});

test('an empty link and a path out of the repository are errors', () => {
  assert.ok(bad(''));
  assert.ok(bad('#'));
  assert.ok(bad('../../README.md'));
});

test('a line of a file that is not Markdown is a target', () => {
  const file = 'https://github.com/callstack/linaria/blob/master/packages/core';
  assert.equal(ok('../packages/core/src/css.ts#L10'), `${file}/src/css.ts#L10`);
  assert.equal(
    ok('../packages/core/src/css.ts#L10-L12'),
    `${file}/src/css.ts#L10-L12`
  );
  assert.ok(bad('../packages/core/src/css.ts#nope'));
  assert.ok(bad('../packages/core/src/nope.ts#L10'));
  assert.ok(bad('../README.md#L10'));
  assert.ok(bad('../examples/vite#L10'));
});

test('an image of the repository is loaded from GitHub', () => {
  /** @param {string} href */
  const image = (href) => resolveImage(href, index);
  const src =
    'https://raw.githubusercontent.com/callstack/linaria/master/website/assets/logo.svg';
  assert.deepEqual(image('../website/assets/logo.svg'), { href: src });
  assert.deepEqual(image('/website/assets/logo.svg'), { href: src });
  assert.deepEqual(image('https://example.com/a.png'), {
    href: 'https://example.com/a.png',
  });
  assert.deepEqual(image('./pic.png'), {
    error: 'there is no docs/pic.png in the repository',
  });
  for (const href of [
    '',
    '#logo',
    '../examples/vite',
    '../../logo.svg',
    '//example.com/a.png',
    'data:image/png;base64,AAAA',
    'mailto:a@example.com',
  ]) {
    assert.ok(image(href).error, href);
  }
});
