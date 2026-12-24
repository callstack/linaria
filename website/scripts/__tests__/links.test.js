import assert from 'node:assert/strict';
import { test } from 'node:test';

import { docPath } from '../docs-manifest.js';
import { resolveLink } from '../links.js';

const index = {
  ids: (file) =>
    ({
      'FEATURE_FLAGS.md': ['feature-flags'],
      'BUNDLERS_INTEGRATION.md': ['rollup', 'vite', 'rollup-1'],
      '../README.md': ['setup'],
    })[file] ?? [],
  exists: (path) =>
    ['README.md', 'examples/vite', 'docs/BASICS.md'].includes(path),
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
