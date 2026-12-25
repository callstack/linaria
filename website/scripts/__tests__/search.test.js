import assert from 'node:assert/strict';
import { test } from 'node:test';

import { isSearchKey, keyHint, search } from '../../src/client/search-core.js';
import { buildSearchIndex } from '../search-index.js';

const entries = [
  {
    url: '/docs/basics/',
    page: 'Basics',
    heading: 'Basics',
    text: 'Dynamic values are covered elsewhere. Write styles in the css tag.',
  },
  {
    url: '/docs/dynamic-styles/',
    page: 'Dynamic styles',
    heading: 'Dynamic styles',
    text: 'Styles are extracted at build time.',
  },
  {
    url: '/docs/atomic-css/#usage',
    page: 'Atomic CSS',
    heading: 'Usage in Linaria',
    text: 'Import css from @linaria/atomic.',
  },
];

test('a word in a title beats the same word in text', () => {
  assert.equal(search(entries, 'dyn')[0].url, '/docs/dynamic-styles/');
});

test('every word must match', () => {
  assert.deepEqual(
    search(entries, 'atomic usage').map((h) => h.url),
    ['/docs/atomic-css/#usage']
  );
  assert.deepEqual(search(entries, 'atomic nope'), []);
});

test('odd queries give nothing and do not throw', () => {
  for (const query of ['', '   ', '${(', '.*+?^$[]\\', '()'])
    assert.deepEqual(search(entries, query), []);
});

test('dashes and underscores alone are not words', () => {
  const flags = [{ url: '/', page: 'CLI', heading: 'CLI', text: '--fix __x' }];
  for (const query of ['-', '--', '_', '- _'])
    assert.deepEqual(search(flags, query), []);
  assert.equal(search(flags, '--f').length, 1);
});

test('a flag is found by its name, with its dashes and without them', () => {
  const flags = [
    {
      url: '/docs/cli/',
      page: 'CLI',
      heading: 'CLI',
      text: 'Pass --config-file to name the file.',
    },
  ];
  for (const query of ['config-file', '--config', '--config-file', '-config']) {
    const [hit] = search(flags, query);
    assert.equal(hit?.url, '/docs/cli/', query);
    assert.match(hit.excerpt, /--config-file/);
  }
  for (const query of ['-', '--', 'file-']) {
    assert.deepEqual(search(flags, query), [], query);
  }
});

test('the excerpt shows the match and stays short', () => {
  const [hit] = search(entries, 'extracted');
  assert.match(hit.excerpt, /extracted/);
  assert.ok(hit.excerpt.length <= 160);
});

test('the excerpt of a long text is cut between words around the match', () => {
  const filler = 'lorem ipsum dolor '.repeat(40);
  /** @param {string} text */
  const excerpt = (text) =>
    search([{ url: '/', page: 'P', heading: 'H', text }], 'needle')[0].excerpt;

  const middle = excerpt(`${filler}needle ${filler}`);
  assert.match(middle, /^…(lorem|ipsum|dolor) .*\bneedle\b.* \w+…$/);
  assert.ok(middle.length <= 160);
  assert.match(excerpt(`needle ${filler}`), /^needle /);
  assert.match(excerpt(`${filler}needle`), / needle$/);

  // A match longer than the excerpt has no place to cut
  const long = excerpt(`${filler}needle${'x'.repeat(400)} ${filler}`);
  assert.match(long, /needle/);
  assert.ok(long.length <= 160);
});

test('the excerpt of a match in a title is the start of the text', () => {
  assert.equal(
    search(entries, 'usage')[0].excerpt,
    'Import css from @linaria/atomic.'
  );
});

test('a word matches by its beginning and in any case', () => {
  assert.equal(search(entries, 'EXTR').length, 1);
  assert.equal(search(entries, '@linaria/atomic').length, 1);
  assert.deepEqual(search(entries, 'tracted'), []);
});

test('a page beats a heading, a heading beats text, a tie keeps the order', () => {
  /** @type {(url: string, page: string, heading: string, text: string) => import('../../src/types').SearchEntry} */
  const entry = (url, page, heading, text) => ({ url, page, heading, text });
  const mixed = [
    entry('text-1', 'A', 'B', 'word word word'),
    entry('text-2', 'A', 'B', 'word'),
    entry('heading', 'A', 'word', ''),
    entry('page', 'word', 'B', ''),
  ];
  assert.deepEqual(
    search(mixed, 'word').map(({ url }) => url),
    ['page', 'heading', 'text-1', 'text-2']
  );
  assert.equal(search(mixed, 'word', 2).length, 2);
});

test('there are at most eight hits', () => {
  const many = Array.from({ length: 20 }, () => entries[0]);
  assert.equal(search(many, 'basics').length, 8);
});

test('the search opens with the key K of any layout', () => {
  /** @param {object} event */
  const opens = (event) =>
    isSearchKey({
      key: 'k',
      code: 'KeyK',
      metaKey: false,
      ctrlKey: true,
      altKey: false,
      shiftKey: false,
      ...event,
    });
  assert.ok(opens({}));
  assert.ok(opens({ ctrlKey: false, metaKey: true }));
  assert.ok(opens({ key: 'K' })); // with Caps Lock
  assert.ok(opens({ code: 'KeyV' })); // Dvorak
  assert.ok(opens({ key: 'л' }));
  // The key at the place of K has another Latin letter on Dvorak
  assert.ok(!opens({ key: 't' }));
  assert.ok(!opens({ key: 'д', code: 'KeyL' }));
  assert.ok(!opens({ ctrlKey: false }));
  assert.ok(!opens({ altKey: true }));
  assert.ok(!opens({ shiftKey: true }));
  // Autofill sends key events without a key
  assert.ok(!opens({ key: undefined, code: undefined }));
});

test('the key hint is that of the platform', () => {
  assert.equal(keyHint('MacIntel'), '⌘K');
  assert.equal(keyHint('iPhone'), '⌘K');
  assert.equal(keyHint('Win32'), 'Ctrl K');
  assert.equal(keyHint('Linux x86_64'), 'Ctrl K');
});

test('the index has an entry for every section, with the whole text', () => {
  const text = 'word '.repeat(1000);
  const doc = {
    path: '/docs/basics/',
    title: 'Basics',
    sections: [
      { id: null, heading: 'Basics', text: 'Intro' },
      { id: 'usage', heading: 'Usage', text },
    ],
  };
  assert.deepEqual(
    buildSearchIndex([/** @type {import('../../src/types').Doc} */ (doc)]),
    [
      {
        url: '/docs/basics/',
        page: 'Basics',
        heading: 'Basics',
        text: 'Intro',
      },
      { url: '/docs/basics/#usage', page: 'Basics', heading: 'Usage', text },
    ]
  );
});
