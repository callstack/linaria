import dedent from 'dedent';
import type { AtRule } from 'postcss';
import postcss from 'postcss';
import * as postcssPlugin from 'prettier/plugins/postcss';
import { format } from 'prettier/standalone';

import collect from '../src/collect';

// prettier 3 formats asynchronously; the standalone build with an explicit plugin also runs without
// --experimental-vm-modules
const prettyPrint = (src: string) =>
  format(src, { parser: 'scss', plugins: [postcssPlugin] });

const testCollect = (html: string, css: string) => {
  const { critical, other } = collect(html, css);
  test('critical', async () =>
    expect(await prettyPrint(critical)).toMatchSnapshot());
  test('other', async () => expect(await prettyPrint(other)).toMatchSnapshot());
};

const html = dedent`
  <div class="linaria lily">
    <span class="lotus"></div>
  </div>
`;

describe('collects complex css', () => {
  const css = dedent`
    .lotus {
      vertical-align: top;
    }

    @media (max-width: 1200px) {
      .lotus {
        vertical-align: bottom;
      }
    }

    @supports (object-fit: cover) {
      .unrelated-nested {
        float: left;
        animation: custom-animation;
      }

      .unrelated-nested2 {
        float: left;
      }
    }

    @supports (object-fit: contain) {
      .lotus {
        object-fit: contain;
      }

      .linaria::before,
      .linaria::after {
        content: '';
        object-fit: contain;
      }
    }

    @keyframes custom-animation {
      0% { opacity: 0 }
      50% { opacity: 0 }
      100% { opacity: 1 }
    }

    .linaria {
      float: left;
      flex: 1;
      animation: custom-animation .2s;
    }

    .linaria:hover {
      float: right;
    }

    .linaria > span,
    .linaria + .linaria,
    .linaria ~ div {
      display: none;
    }

    .linaria > span {
      display: none;
    }

    .linaria::after {
      display: block;
    }

    .unrelated {
      animation-name: custom-animation;
    }

    .unrelated2 {
      animation: custom-animation .3s;
    }

    .lily {
      color: #fff;
    }

    [data-theme=dark] .lily {
      color: #000;
    }

    .unrelated3 {
      flex: 0;
    }

    .linaria ~ div {}
    .linaria.linaria2{}
  `;

  testCollect(html, css);
});

describe('simple class name', () => {
  const css = dedent`
    .linaria {}
    .classname {}
  `;

  testCollect(html, css);
});

describe('classname in @rule', () => {
  const css = dedent`
    @supports (object-fit: cover) { .linaria {} }
    @media (min-width: 600px) { .linaria {} }
    @charset () { .linaria {} }
    @import () { .linaria {} }
    @namespace () { .linaria {} }
    @media () { .linaria {} }
    @supports () { .linaria {} }
    @document () { .linaria {} }
    @page () { .linaria {} }
    @keyframes () { .linaria {} }
    @viewport () { .linaria {} }
    @counter-style () { .linaria {} }
    @font-feature-values () { .linaria {} }

    @supports (object-fit: cover) { .other {} }
    @media (min-width: 600px) { .other {} }
    @charset () { .other {} }
    @import () { .other {} }
    @namespace () { .other {} }
    @media () { .other {} }
    @supports () { .other {} }
    @document () { .other {} }
    @page () { .other {} }
    @keyframes () { .other {} }
    @viewport () { .other {} }
    @counter-style () { .other {} }
    @font-feature-values () { .other {} }
  `;

  testCollect(html, css);
});

describe('works with CSS combinators', () => {
  const css = dedent`
    .linaria + span {}
    .linaria ~ div {}
    .linaria > a {}
    .linaria b {}

    .other + span {}
    .other ~ div {}
    .other > a {}
    .other b {}
  `;
  testCollect(html, css);
});

describe('works with pseudo-class and pseudo-elements', () => {
  const css = dedent`
    .linaria:active {}
    .linaria::before {}

    .other:active {}
    .other::before {}
  `;
  testCollect(html, css);
});

describe('works with global css', () => {
  const css = dedent`
    body { font-size: 13.37px; }

    html { -webkit-font-smoothing: antialiased; }

    h1 { font-weight: bold; }

    .linaria:active {}
    .linaria::before {}

    .other:active {}
    .other::before {}
  `;

  const { critical, other } = collect(html, css);

  test('critical', async () =>
    expect(await prettyPrint(critical)).toMatchSnapshot());
  test('other', async () => expect(await prettyPrint(other)).toMatchSnapshot());
});

describe('handles top-level @font-face', () => {
  const css = dedent`
    @font-face {
      font-family: MyFont;
      font-weight: normal;
      font-style: normal;
      src: url(MyFont.woff);
    }
  `;
  const { critical, other } = collect(html, css);

  test('critical', async () =>
    expect(await prettyPrint(critical)).toMatchSnapshot());
  test('other', async () => expect(await prettyPrint(other)).toMatchSnapshot());
});

// there was a bug when the whole atrule was included for each child rule
describe('include atrule once', () => {
  const css = dedent`
    @media screen {
      body {
        font-size: 10px;
      }
      h1 {
        font-size: 20px;
      }
      .class {
        font-size: 15px;
      }
    }
  `;
  const { critical, other } = collect(html, css);

  test('critical', async () =>
    expect(await prettyPrint(critical)).toMatchSnapshot());
  test('other', async () => expect(await prettyPrint(other)).toMatchSnapshot());
});

describe('ignore empty class attribute', () => {
  const code = dedent`
    <div class=""></div>
    <div class="a"></div>
    <div class=""></div>
    <div class="b"></div>
    <div class=""></div>
  `;

  const css = dedent`
    .not-exist {}
  `;

  const { critical } = collect(code, css);
  test('critical should be empty', () => expect(critical).toEqual(''));
});

test('does not match selectors in ignoredClasses list', () => {
  const code = dedent`
    <div class="lily ltr dir"></div>
  `;

  const css = dedent`
    .linaria.dir {}
    .linaria.ltr {}
    .lily {}
  `;

  const { critical, other } = collect(code, css, {
    ignoredClasses: ['ltr', 'dir'],
  });
  expect(critical).toMatchInlineSnapshot(`".lily {}"`);
  expect(other).toMatchInlineSnapshot(`
    ".linaria.dir {}
    .linaria.ltr {}"
  `);
});

test('does not match selectors in blockedClasses list', () => {
  const code = dedent`
    <div class="lily linaria ltr dir"></div>
  `;

  const css = dedent`
    .linaria.ltr {}
    .linaria.rtl {}
    .lily {}
  `;

  const { critical, other } = collect(code, css, { blockedClasses: ['rtl'] });
  expect(critical).toMatchInlineSnapshot(`
    ".linaria.ltr {}
    .lily {}"
  `);
  expect(other).toMatchInlineSnapshot(`".linaria.rtl {}"`);
});

test('does not match child selectors in blockedClasses list for media queries', () => {
  const code = dedent`
    <div class="lily linaria ltr dir"></div>
  `;

  const css = dedent`
  @media only screen and (max-width:561.5px) {
    .dir-ltr.left_6_3_l9xil3s {
      padding-left: 24px !important;
    }

    .dir-rtl.left_6_3_l9xil3s {
      padding-right: 24px !important;
    }
  }
  `;

  const { critical, other } = collect(code, css, {
    blockedClasses: ['dir-rtl'],
  });

  expect(critical).toMatchInlineSnapshot(`
    "@media only screen and (max-width:561.5px) {
      .dir-ltr.left_6_3_l9xil3s {
        padding-left: 24px !important;
      }
    }"
  `);
  expect(other).toMatchInlineSnapshot(`
    "@media only screen and (max-width:561.5px) {

      .dir-rtl.left_6_3_l9xil3s {
        padding-right: 24px !important;
      }
    }"
  `);
});

const selectorsOf = (css: string) => {
  const selectors: string[] = [];
  postcss.parse(css).walkRules((rule) => {
    selectors.push(rule.selector);
  });
  return selectors;
};

test.each(['class="hero"', "class='hero'", 'class=hero'])(
  'collects critical CSS for %s',
  (attribute) => {
    const markup = `<main class="shell"><h1 ${attribute}>Headline</h1></main>`;
    const css = '.shell {}\n.hero {}\n.unrelated {}';

    const { critical, other } = collect(markup, css);
    expect(selectorsOf(critical)).toEqual(['.shell', '.hero']);
    expect(selectorsOf(other)).toEqual(['.unrelated']);
  }
);

test('does not take escaped quotes in serialized HTML for an unquoted class', () => {
  // HTML in a JSON string, as in data passed to the client for hydration
  const markup =
    '<main class="shell"></main><script>{"html":"<a class=\\"md:flex\\">"}</script>';
  const css = '.shell {}\n.md\\:flex {}';

  const { critical, other } = collect(markup, css);
  expect(critical).toBe('.shell {}');
  expect(other).toBe('.md\\:flex {}');
});

test('splits rules of an at-rule between critical and other', () => {
  const css = dedent`
    @media (min-width: 600px) {
      .unrelated { color: red; }
      .linaria { color: blue; }
      .unrelated2 { color: green; }
    }
  `;

  const { critical, other } = collect(html, css);
  expect(selectorsOf(critical)).toEqual(['.linaria']);
  expect(selectorsOf(other)).toEqual(['.unrelated', '.unrelated2']);
});

test('excludes every rule with a blocked class', () => {
  const css = dedent`
    .linaria.rtl { color: red; }
    .linaria.rtl { color: blue; }
    .linaria.rtl { color: green; }
    .linaria { color: black; }
  `;

  const { critical } = collect(html, css, { blockedClasses: ['rtl'] });
  expect(selectorsOf(critical)).toEqual(['.linaria']);
});

test('keeps the whitespace between rules', () => {
  const critical = '.linaria {}\n.lily {}\n\n.lotus {}\n\n\n.linaria .lily {}';
  const other = '.other {}\n.other2 {}\n\n.other3 {}';

  expect(collect(html, `${critical}\n\n${other}`)).toEqual({ critical, other });
});

test('puts no blank line before the keyframes appended after the last critical rule', () => {
  const css = '.linaria { animation: spin }\n.lily {}\n\n@keyframes spin {}';

  expect(collect(html, css).critical).toBe(
    '.linaria { animation: spin }\n.lily {}\n@keyframes spin {}'
  );
});

test('keeps the stylesheet whitespace before the keyframes appended after the only critical rule', () => {
  const css = '.linaria { animation: spin }\n.other {}\n\n@keyframes spin {}';

  expect(collect(html, css).critical).toBe(
    '.linaria { animation: spin }\n\n@keyframes spin {}'
  );
});

test('keeps the order of rules in a large stylesheet', () => {
  const rules: string[] = [];
  const expectedCritical: string[] = [];
  const expectedOther: string[] = [];
  for (let i = 0; i < 20000; i += 1) {
    if (i % 1000 === 0) {
      rules.push(
        `@media (min-width: ${i}px) { .linaria-${i} {} .other-${i} {} }`
      );
      expectedCritical.push(`.linaria-${i}`);
      expectedOther.push(`.other-${i}`);
    } else {
      const selector = i % 2 ? `.linaria-${i}` : `.other-${i}`;
      rules.push(`${selector} {}`);
      (i % 2 ? expectedCritical : expectedOther).push(selector);
    }
  }

  const { critical, other } = collect(html, rules.join('\n'));
  expect(selectorsOf(critical)).toEqual(expectedCritical);
  expect(selectorsOf(other)).toEqual(expectedOther);
});

test.each([
  ['animation', 'spin 1s linear', ['spin']],
  ['animation', '1s linear spin', ['spin']],
  ['animation', '1s spin linear', ['spin']],
  ['animation', '1s\tlinear\nspin', ['spin']],
  ['animation', 'spin 1s, fade 2s', ['spin', 'fade']],
  ['animation', '1s steps(2, end) spin, 2s ease-in fade', ['spin', 'fade']],
  ['animation-name', 'spin, fade', ['spin', 'fade']],
])('collects keyframes for %s: %s', (property, value, expected) => {
  const css = `
    .linaria { ${property}: ${value}; }
    .other { animation: unused 1s; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes fade { to { opacity: 0; } }
    @keyframes unused { to { opacity: 1; } }
  `;
  const { critical } = collect(html, css);
  const names: string[] = [];
  postcss.parse(critical).walkAtRules('keyframes', (rule) => {
    names.push(rule.params);
  });
  expect(names).toEqual(expected);
});

test.each([
  ['has no class attribute', '<div></div>', []],
  ['only has ignored classes', '<div class="ignored"></div>', ['ignored']],
])(
  'does not mark class selectors as critical when the html %s',
  (_, page, ignoredClasses) => {
    const css = '.linaria { color: red; } .lotus { color: blue; }';
    const { critical, other } = collect(page, css, { ignoredClasses });
    expect(critical).toBe('');
    expect(other).toContain('.linaria');
    expect(other).toContain('.lotus');
  }
);

test.each([
  ['a tab', 'other\tlinaria'],
  ['a newline', 'other\nlinaria'],
  ['multiple spaces and a line break', 'other  \n  linaria'],
  ['a carriage return and a newline', 'other\r\nlinaria'],
  ['a form feed', 'other\flinaria'],
])('collects classes separated by %s in the class attribute', (_, value) => {
  const css = `
    .linaria { color: red; }
    .lonely { color: blue; }
  `;
  const { critical } = collect(`<div class="${value}"></div>`, css);
  expect(critical).toContain('.linaria');
  expect(critical).not.toContain('.lonely');
});

test('keeps a non-breaking space inside a class name', () => {
  const css = `
    .linaria { color: red; }
  `;
  const { critical, other } = collect(
    '<div class="other\u00a0linaria"></div>',
    css
  );
  expect(critical).not.toContain('.linaria');
  expect(other).toContain('.linaria');
});

test('puts keyframes used only by other rules into other', () => {
  const css = dedent`
    .linaria { animation: spin 1s; }
    .other { animation: fade 1s; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes fade { to { opacity: 0; } }
  `;
  const { critical, other } = collect(html, css);

  expect(critical).toBe(
    '.linaria { animation: spin 1s; }\n@keyframes spin { to { transform: rotate(360deg); } }'
  );
  expect(other).toBe(
    '.other { animation: fade 1s; }\n@keyframes fade { to { opacity: 0; } }'
  );
});

test('puts vendor-prefixed keyframes where the unprefixed ones go', () => {
  const css = dedent`
    .linaria { -webkit-animation: spin 1s; animation: spin 1s; }
    .other { -webkit-animation: fade 1s; animation: fade 1s; }
    @-webkit-keyframes spin { to { opacity: 1; } }
    @keyframes spin { to { opacity: 1; } }
    @-webkit-keyframes fade { to { opacity: 0; } }
    @keyframes fade { to { opacity: 0; } }
  `;
  const { critical, other } = collect(html, css);

  expect(critical).toBe(
    [
      '.linaria { -webkit-animation: spin 1s; animation: spin 1s; }',
      '@-webkit-keyframes spin { to { opacity: 1; } }',
      '@keyframes spin { to { opacity: 1; } }',
    ].join('\n')
  );
  expect(other).toBe(
    [
      '.other { -webkit-animation: fade 1s; animation: fade 1s; }',
      '@-webkit-keyframes fade { to { opacity: 0; } }',
      '@keyframes fade { to { opacity: 0; } }',
    ].join('\n')
  );
});

test.each(['@keyframes', '@-webkit-keyframes'])(
  'splits an at-rule that only has %s, and keeps it around them',
  (name) => {
    const css = dedent`
      .linaria { animation: spin 1s; }
      .other { animation: fade 1s; }
      @supports (display: grid) {
        ${name} spin { to { opacity: 1; } }
        ${name} fade { to { opacity: 0; } }
      }
    `;
    const { critical, other } = collect(html, css);

    expect(critical).toBe(
      [
        '.linaria { animation: spin 1s; }',
        '@supports (display: grid) {',
        `  ${name} spin { to { opacity: 1; } }`,
        '}',
      ].join('\n')
    );
    expect(other).toBe(
      [
        '.other { animation: fade 1s; }',
        '@supports (display: grid) {',
        `  ${name} fade { to { opacity: 0; } }`,
        '}',
      ].join('\n')
    );
  }
);

test('does not leave nested at-rules emptied by the split of keyframes', () => {
  const css = dedent`
    .linaria { animation: spin 1s; }
    @supports (display: grid) {
      @media (min-width: 1px) { @keyframes spin { to { opacity: 1; } } }
      @media (min-width: 2px) { @keyframes fade { to { opacity: 0; } } }
    }
  `;
  const { critical, other } = collect(html, css);

  expect(critical).toBe(
    [
      '.linaria { animation: spin 1s; }',
      '@supports (display: grid) {',
      '  @media (min-width: 1px) { @keyframes spin { to { opacity: 1; } } }',
      '}',
    ].join('\n')
  );
  expect(other).toBe(
    [
      '@supports (display: grid) {',
      '  @media (min-width: 2px) { @keyframes fade { to { opacity: 0; } } }',
      '}',
    ].join('\n')
  );
});

test('keeps top-level at-rules without rules in other, in stylesheet order', () => {
  const css = dedent`
    @import url("theme.css");
    @property --angle { syntax: '<angle>'; inherits: false; initial-value: 0deg; }
    .other { color: red; }
    @counter-style thumbs { system: cyclic; symbols: "👍"; suffix: " "; }
    .linaria { color: blue; }
  `;
  const { critical, other } = collect(html, css);

  expect(critical).toBe('.linaria { color: blue; }');
  expect(other).toBe(
    [
      '@import url("theme.css");',
      "@property --angle { syntax: '<angle>'; inherits: false; initial-value: 0deg; }",
      '.other { color: red; }',
      '@counter-style thumbs { system: cyclic; symbols: "👍"; suffix: " "; }',
    ].join('\n')
  );
});

test('does not put at-rules emptied by nested at-rules into other', () => {
  const css = dedent`
    @media (min-width: 1px) {
      /* grid */
      @supports (display: grid) { .linaria { color: red; } }
    }
  `;
  const { other } = collect(html, css);

  expect(other).toBe('');
});

// Each rule with the at-rules that enclose it, outermost first
const scopedSelectorsOf = (css: string) => {
  const selectors: string[] = [];
  postcss.parse(css).walkRules((rule) => {
    const scope = [rule.selector];
    let { parent } = rule;
    while (parent?.type === 'atrule') {
      const atRule = parent as AtRule;
      scope.unshift(`@${atRule.name} ${atRule.params}`);
      parent = atRule.parent;
    }
    selectors.push(scope.join(' > '));
  });
  return selectors;
};

describe('keeps the enclosing at-rules of a rule in a nested at-rule', () => {
  test('in critical', async () => {
    const css =
      '@media (min-width: 1px) { @supports (display: grid) { .linaria { color: red; } } }';
    const { critical, other } = collect(html, css);

    expect(await prettyPrint(critical)).toBe(await prettyPrint(css));
    expect(other).toBe('');
  });

  test('in other', async () => {
    const css =
      '@media (min-width: 1px) { @supports (display: grid) { .other { color: red; } } }';
    const { critical, other } = collect(html, css);

    expect(critical).toBe('');
    expect(await prettyPrint(other)).toBe(await prettyPrint(css));
  });

  test('when the rules of the nested at-rule are split', () => {
    const css = dedent`
      @media (min-width: 1px) {
        @supports (display: grid) {
          .linaria { color: red; }
          .other { color: blue; }
        }
      }
    `;
    const { critical, other } = collect(html, css);

    expect(scopedSelectorsOf(critical)).toEqual([
      '@media (min-width: 1px) > @supports (display: grid) > .linaria',
    ]);
    expect(scopedSelectorsOf(other)).toEqual([
      '@media (min-width: 1px) > @supports (display: grid) > .other',
    ]);
  });

  test('when the outer at-rule has rules of its own', () => {
    const css = dedent`
      @media (min-width: 1px) {
        .linaria { color: red; }
        @supports (display: grid) { .other { color: blue; } }
      }
    `;
    const { critical, other } = collect(html, css);

    expect(scopedSelectorsOf(critical)).toEqual([
      '@media (min-width: 1px) > .linaria',
    ]);
    expect(scopedSelectorsOf(other)).toEqual([
      '@media (min-width: 1px) > @supports (display: grid) > .other',
    ]);
  });

  test('three levels deep', () => {
    const css =
      '@media (min-width: 1px) { @supports (display: grid) { @layer base { .linaria { color: red; } } } }';
    const { critical, other } = collect(html, css);

    expect(scopedSelectorsOf(critical)).toEqual([
      '@media (min-width: 1px) > @supports (display: grid) > @layer base > .linaria',
    ]);
    expect(other).toBe('');
  });
});

test('ends a statement at-rule with a semicolon when it is the last in other', () => {
  const { other } = collect(html, '@import url("theme.css");');

  expect(other).toBe('@import url("theme.css");');
});
