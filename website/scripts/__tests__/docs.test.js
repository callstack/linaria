import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { DOC_GROUPS } from '../docs-manifest.js';
import { loadDocs } from '../docs.js';

const COUNT = DOC_GROUPS.flatMap(({ docs }) => docs).length;

test('every document is a page, and every link in them resolves', async () => {
  const docs = await loadDocs();
  assert.equal(docs.length, COUNT);
  assert.equal(docs[0].path, '/docs/');
  assert.equal(docs[0].prev, null);
  assert.deepEqual(docs[1].prev, { path: '/docs/', label: docs[0].label });
  assert.equal(docs.at(-1).next, null);
  assert.equal(new Set(docs.map((d) => d.path)).size, COUNT);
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
      'FLAGS.md: it is not in website/scripts/docs-manifest.js',
      'FEATURE_FLAGS.md: it is in website/scripts/docs-manifest.js but not in docs/',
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

test('a document without a heading is a problem', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'linaria-docs-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await writeFile(join(dir, 'BASICS.md'), 'Text without a heading.\n');
  await writeFile(join(dir, 'THEMING.md'), '# Theming\n');

  await assert.rejects(loadDocs(dir), ({ message }) => {
    assert.match(message, /^BASICS\.md: it has no title/m);
    assert.doesNotMatch(message, /^THEMING\.md/m);
    return true;
  });
});

test('images that lead nowhere and raw HTML are problems', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'linaria-docs-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await writeFile(
    join(dir, 'BASICS.md'),
    [
      '# Basics',
      '![no](./pic.png)',
      '![yes](../website/assets/linaria-logo.svg)',
      '<!-- a note -->',
      `<div\n  class="a" title="${'long '.repeat(40)}">`,
      '```html\n<p>\n```',
    ].join('\n\n')
  );

  await assert.rejects(loadDocs(dir), ({ message }) => {
    const lines = message
      .split('\n')
      .filter((line) => line.startsWith('BASICS.md: '));
    assert.equal(lines.length, 2, message);
    assert.equal(
      lines[0],
      'BASICS.md: ./pic.png: there is no docs/pic.png in the repository'
    );
    assert.match(
      lines[1],
      /^BASICS\.md: <div class="a" title="long .{0,60}…: raw HTML is not supported by the site; write it in Markdown$/
    );
    return true;
  });
});
