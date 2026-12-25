import assert from 'node:assert/strict';
import { test } from 'node:test';

import { currentSection, readingLine } from '../../src/client/toc-core.js';

test('the section being read is the last one whose heading passed the line', () => {
  assert.equal(currentSection([-500, -20, 300, 900], 150), 1);
  assert.equal(currentSection([-500, 150, 300], 150), 1);
  assert.equal(currentSection([-500, 151, 300], 150), 0);
  assert.equal(currentSection([-500, -300, -20], 150), 2);
});

test('before the first heading no section is being read', () => {
  assert.equal(currentSection([200, 300], 150), null);
  assert.equal(currentSection([], 150), null);
});

test('a followed heading is marked, not the subheading right below it', () => {
  const page = { windowHeight: 900, pageHeight: 5000 };
  for (const scrolled of [0, 2000]) {
    const line = readingLine({ ...page, scrolled });
    // The browser puts the heading at the top of the window. The next one is
    // 70 px below it where there is no text between them.
    assert.equal(currentSection([-400, 0, 70], line), 1);
    // A heading a little below the edge is being read too
    assert.equal(currentSection([-400, 40, 600], line), 1);
  }
});

test('at the end of the page the line is the lower edge of the window', () => {
  // The headings of the last screen can not come up to the line
  const page = { windowHeight: 900, pageHeight: 5000 };
  assert.equal(readingLine({ ...page, scrolled: 4100 }), 900);
  assert.equal(readingLine({ ...page, scrolled: 4099.4 }), 900);
  assert.ok(readingLine({ ...page, scrolled: 4090 }) < 100);
  // A page that does not scroll is at its top
  assert.ok(
    readingLine({ windowHeight: 900, pageHeight: 900, scrolled: 0 }) < 100
  );
});
