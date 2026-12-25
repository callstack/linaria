import assert from 'node:assert/strict';
import { test } from 'node:test';

import { matchAnchor } from '../../src/client/anchor-core.js';

test('an anchor in another case finds its heading', () => {
  assert.equal(matchAnchor('#Rollup', ['rollup', 'vite']), 'rollup');
  assert.equal(matchAnchor('#vite', ['rollup', 'vite']), 'vite');
  assert.equal(matchAnchor('#nope', ['rollup']), null);
  assert.equal(matchAnchor('', ['rollup']), null);
  assert.equal(matchAnchor('#%E0%A4%A', ['rollup']), null); // a broken escape does not throw
});
