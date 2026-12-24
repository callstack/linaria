import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { loadDocs } from '../docs.js';

test('every document is a page, and every link in them resolves', async () => {
  const docs = await loadDocs();
  assert.equal(docs.length, 16);
  assert.equal(docs[0].path, '/docs/');
  assert.equal(docs[0].prev, null);
  assert.deepEqual(docs[1].prev, { path: '/docs/', label: docs[0].label });
  assert.equal(docs.at(-1).next, null);
  assert.equal(new Set(docs.map((d) => d.path)).size, 16);
});

test('every document has a description of 160 characters at most', async () => {
  for (const { file, description } of await loadDocs()) {
    assert.ok(description.length > 20, `${file}: ${description}`);
    assert.ok(description.length <= 160, `${file}: ${description}`);
  }
});

test('a renamed document is listed with the links to its anchors', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'linaria-docs-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await writeFile(
    join(dir, 'CONFIGURATION.md'),
    '# Configuration\n\n[Flags](./FEATURE_FLAGS.md#feature-flags)\n'
  );
  await writeFile(join(dir, 'FLAGS.md'), '# Feature Flags\n');

  await assert.rejects(loadDocs(dir), (error) => {
    assert.notEqual(error.code, 'ENOENT', error.message);
    const lines = error.message.split('\n');
    for (const start of [
      'FLAGS.md: it is not in docs-manifest.js',
      'FEATURE_FLAGS.md: it is in docs-manifest.js but not in docs/',
      'CONFIGURATION.md: ./FEATURE_FLAGS.md#feature-flags: ',
    ]) {
      assert.ok(
        lines.some((line) => line.startsWith(start)),
        `"${start}" is not in:\n${error.message}`
      );
    }
    return true;
  });
});
