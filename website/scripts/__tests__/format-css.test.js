import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatCss } from '../format-css.js';

test('formatCss lays rules out', () => {
  assert.equal(
    formatCss('.a{color:red;}.a:hover{color:blue;}'),
    '.a {\n  color: red;\n}\n.a:hover {\n  color: blue;\n}'
  );
  assert.equal(
    formatCss('@media (min-width:1px){.a{color:red;}}'),
    '@media (min-width:1px) {\n  .a {\n    color: red;\n  }\n}'
  );
});

test('formatCss leaves strings and brackets whole', () => {
  assert.equal(
    formatCss('.a{content:"{;}";background:url(data:image/png;base64,AA)}'),
    '.a {\n  content: "{;}";\n  background: url(data:image/png;base64,AA);\n}'
  );
});
