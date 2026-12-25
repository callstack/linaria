import assert from 'node:assert/strict';
import { test } from 'node:test';

import { highlight } from '../highlight.js';
import { renderMarkdown } from '../markdown.js';

test('the first heading is the title and is left out of the body', () => {
  const doc = renderMarkdown('# Basics\n\nText.');
  assert.equal(doc.title, 'Basics');
  assert.equal(doc.titleId, 'basics');
  assert.doesNotMatch(doc.html, /<h1/);
});

test('later top-level headings go one level down, with what is under them', () => {
  const doc = renderMarkdown(
    '# Migration Guide\n\n## Intro\n\n# 8.x from 7.x\n\n## For Users\n\n# 7.x from 6.x\n\n## For Users'
  );
  assert.deepEqual(doc.headings, [
    { depth: 2, id: 'intro', text: 'Intro' },
    { depth: 2, id: '8x-from-7x', text: '8.x from 7.x' },
    { depth: 3, id: 'for-users', text: 'For Users' },
    { depth: 2, id: '7x-from-6x', text: '7.x from 6.x' },
    { depth: 3, id: 'for-users-1', text: 'For Users' },
  ]);
});

test("a heading with code gets GitHub's id and plain text", () => {
  const [heading] = renderMarkdown(
    '# T\n\n## `@linaria/babel-preset`'
  ).headings;
  assert.deepEqual(heading, {
    depth: 2,
    id: 'linariababel-preset',
    text: '@linaria/babel-preset',
  });
});

test('a fence without a known language is plain escaped text', () => {
  for (const fence of ['```', '```nope']) {
    const { html } = renderMarkdown(`# T\n\n${fence}\n<div class="a">\n\`\`\``);
    assert.match(html, /&lt;div class=&quot;a&quot;&gt;|&lt;div class="a"&gt;/);
  }
});

test('the language of a fence is read in any case', () => {
  const upper = renderMarkdown('# T\n\n```JS\nconst a = 1;\n```').html;
  const lower = renderMarkdown('# T\n\n```js\nconst a = 1;\n```').html;
  assert.match(lower, /--code-token-keyword/);
  assert.equal(upper, lower);
});

test('the address of an image goes through resolveImage', () => {
  const { html } = renderMarkdown(
    '# T\n\n![a](./a.png)\n\n| b |\n| - |\n| ![b](./b.png) |',
    {
      resolveImage: (href) => `https://example.com/${href.slice(2)}`,
      resolveLink: () => assert.fail('an image is not a link'),
    }
  );
  assert.match(html, /<img src="https:\/\/example\.com\/a\.png" alt="a">/);
  assert.match(html, /<img src="https:\/\/example\.com\/b\.png" alt="b">/);
});

test('raw HTML is reported and never written to the page', () => {
  /** @param {string} source */
  const render = (source) => {
    /** @type {string[]} */
    const found = [];
    const { html } = renderMarkdown(`# T\n\n${source}`, {
      onRawHtml: (raw) => found.push(raw),
    });
    return { found, html };
  };

  const block = render('<img src=x onerror=alert(1)>');
  assert.deepEqual(block.found, ['<img src=x onerror=alert(1)>']);
  assert.doesNotMatch(block.html, /<img/);

  const inline = render('Some <b onclick="x()">text</b>.');
  assert.deepEqual(inline.found, ['<b onclick="x()">', '</b>']);
  assert.equal(inline.html.trim(), '<p>Some text.</p>');

  const afterComment = render('<!-- a --> <i>b</i>');
  assert.equal(afterComment.found.length, 1);
  assert.doesNotMatch(afterComment.html, /<i>/);
});

test('an HTML comment is left out without a report', () => {
  const { html } = renderMarkdown(
    '# T\n\n<!-- a\nnote -->\n\nSome <!-- inline --> text.',
    { onRawHtml: (raw) => assert.fail(raw) }
  );
  assert.equal(html.trim(), '<p>Some  text.</p>');
});

test('HTML in code stays code', () => {
  const { html } = renderMarkdown(
    '# T\n\n```html\n<b onclick="x()">a</b>\n```\n\n`<i>`',
    { onRawHtml: (raw) => assert.fail(raw) }
  );
  assert.match(html, /&#x3C;|&lt;/);
  assert.match(html, /<code>&lt;i&gt;<\/code>/);
  assert.doesNotMatch(html, /<b\b|<i>/);
});

test('tables, links and sections', () => {
  const doc = renderMarkdown(
    '# T\n\nIntro.\n\n## Usage\n\n[x](./BASICS.md#a)\n\n| a | b |\n| - | - |\n| 1 | 2 |',
    { resolveLink: () => '/docs/basics/#a' }
  );
  assert.match(doc.html, /<table>/);
  assert.match(doc.html, /href="\/docs\/basics\/#a"/);
  assert.deepEqual(
    doc.sections.map((s) => [s.id, s.heading]),
    [
      [null, 'T'],
      ['usage', 'Usage'],
    ]
  );
  assert.match(doc.sections[0].text, /Intro\./);
});

test('marks wrap what travels through the demo', () => {
  assert.match(
    highlight('color: var(--a-0);', 'css', /var\(--[\w-]+\)/),
    /<span class="travel">.*var\(--a-0\).*<\/span>/s
  );
});

test('every match of the marks is wrapped', () => {
  const html = highlight(
    'const a = b;\nconst c = b;',
    'js',
    /\bb\b|\bnothing\b/
  );
  assert.equal(html.match(/class="travel"/g)?.length, 2);
});

test('code is coloured with the variables of the theme only', () => {
  const html = highlight(
    'import x from \'y\';\nconst a = <div id="b">{x}</div>;',
    'tsx'
  );
  assert.match(html, /var\(--code-token-keyword\)/);
  assert.doesNotMatch(html, /#[0-9a-f]{3,8}\b|rgba?\(/i);
  assert.doesNotMatch(html, /<pre|<code|<div/);
});

test('a slow machine does not lose the colours of a line', (t) => {
  const expected = highlight('const a = 1;', 'js');
  assert.match(expected, /var\(--code-token-constant\)/);

  // Every reading of the clock is a second later than the one before
  let now = 0;
  t.mock.method(Date, 'now', () => {
    now += 1000;
    return now;
  });
  assert.equal(highlight('const a = 1;', 'js'), expected);
});

test('every heading in the body carries its id', () => {
  const { html } = renderMarkdown(
    '# T\n\n## The `css` tag\n\n# Next\n\n###### Deep'
  );
  assert.match(html, /<h2 id="the-css-tag">The <code>css<\/code> tag<\/h2>/);
  assert.match(html, /<h2 id="next">Next<\/h2>/);
  assert.match(html, /<h6 id="deep">Deep<\/h6>/);
});

test('the id of the title counts among the ids', () => {
  const doc = renderMarkdown('# Usage\n\n## Usage');
  assert.equal(doc.titleId, 'usage');
  assert.equal(doc.headings[0].id, 'usage-1');
});

test('the text of a heading is plain, its HTML is escaped', () => {
  const doc = renderMarkdown(
    '# A & B\n\n## `collect(html: Array<string>) => string` &amp; [more](./X.md "say \\"hi\\"")'
  );
  assert.equal(doc.title, 'A & B');
  assert.deepEqual(doc.headings, [
    {
      depth: 2,
      id: 'collecthtml-arraystring--string--more',
      text: 'collect(html: Array<string>) => string & more',
    },
  ]);
  assert.match(doc.html, /<code>collect\(html: Array&lt;string&gt;\) =&gt;/);
  assert.match(doc.html, / &amp; <a /);
  assert.match(doc.html, /title="say &quot;hi&quot;"/);
});

test('a section holds the text up to the next h2 or h3', () => {
  const { sections } = renderMarkdown(
    [
      '# T',
      '## One',
      '- a `b`\n  - c\n- d',
      '#### Inside',
      '| h |\n| - |\n| cell |',
      '```js\nconst x = 1;\n```',
      '### Two',
      'Line\nbreak &lt;p&gt;.',
      '# Three',
      'End.',
    ].join('\n\n')
  );
  assert.deepEqual(sections, [
    { id: null, heading: 'T', text: '' },
    { id: 'one', heading: 'One', text: 'a b c d Inside h cell const x = 1;' },
    { id: 'two', heading: 'Two', text: 'Line break <p>.' },
    { id: 'three', heading: 'Three', text: 'End.' },
  ]);
});

test('what scrolls sideways takes the focus of the keyboard', () => {
  const { html } = renderMarkdown(
    '# T\n\n```js\na;\n```\n\n| a |\n| - |\n| 1 |'
  );
  assert.match(html, /<pre tabindex="0"><code>/);
  assert.match(
    html,
    /<div tabindex="0" role="region" aria-label="Table"><table>.*<\/table>\s*<\/div>/s
  );
});

test('an empty match of the marks is skipped', () => {
  const html = highlight('color: red;', 'css', /x*/);
  assert.doesNotMatch(html, /travel/);
});
