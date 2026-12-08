import dedent from 'dedent';
import * as postcssPlugin from 'prettier/plugins/postcss';
import { format } from 'prettier/standalone';

import collect from '../src/collect';

// prettier 3 formats asynchronously; the standalone build with an explicit plugin also runs without
// --experimental-vm-modules
const prettyPrint = (src: string) =>
  format(src, { parser: 'scss', plugins: [postcssPlugin] });

const html = dedent`
  <div class="linaria lily">
    <span class="lotus"></div>
  </div>
`;

const expectCollected = async (
  css: string,
  expected: { critical: string; other: string }
) => {
  const { critical, other } = collect(html, css);

  expect(await prettyPrint(critical)).toBe(
    await prettyPrint(expected.critical)
  );
  expect(await prettyPrint(other)).toBe(await prettyPrint(expected.other));
};

describe('keeps the nodes without rules of an outer at-rule in critical', () => {
  test('@font-face', () => {
    const css = dedent`
      @media (min-width: 1px) {
        @supports (display: grid) { .linaria { color: red; } }
        @font-face { font-family: x; }
      }
    `;

    return expectCollected(css, { critical: css, other: '' });
  });

  test('a @layer statement', () => {
    const css = dedent`
      @media (min-width: 1px) {
        @supports (display: grid) { .linaria { color: red; } }
        @layer a;
      }
    `;

    return expectCollected(css, { critical: css, other: '' });
  });

  test('a @layer statement before the layers it orders', () => {
    const css = dedent`
      @media (min-width: 1px) {
        @layer a, b;
        @supports (display: grid) { .lily { margin-left: 1px; } }
      }
      @layer b { .linaria { color: blue; } }
      @layer a { .linaria { color: green; } }
    `;

    return expectCollected(css, { critical: css, other: '' });
  });

  test('unused @keyframes', () => {
    const css = dedent`
      @media (min-width: 1px) {
        @supports (display: grid) { .linaria { color: red; } }
        @keyframes spin { from { opacity: 0; } }
      }
    `;

    return expectCollected(css, { critical: css, other: '' });
  });

  test('a comment', () => {
    const css = dedent`
      @media (min-width: 1px) {
        /* c */
        @supports (display: grid) { .linaria { color: red; } }
      }
    `;

    return expectCollected(css, { critical: css, other: '' });
  });
});

describe('at-rules in a top-level rule', () => {
  test('moves the at-rule out of the rule', () => {
    const css = dedent`
      .lily {
        color: green;
        @media (min-width: 1px) { .linaria { color: red; } }
      }
    `;

    return expectCollected(css, {
      critical: dedent`
        .lily { color: green }
        @media (min-width: 1px) { .linaria { color: red; } }
      `,
      other: '',
    });
  });

  test('keeps the at-rules nested in the moved at-rule', () => {
    const css = dedent`
      .lily {
        color: green;
        @media (min-width: 1px) {
          @supports (display: grid) {
            .linaria { color: red; }
            .other { color: blue; }
          }
        }
      }
    `;

    return expectCollected(css, {
      critical: dedent`
        .lily { color: green; }
        @media (min-width: 1px) {
          @supports (display: grid) { .linaria { color: red; } }
        }
      `,
      other: dedent`
        @media (min-width: 1px) {
          @supports (display: grid) { .other { color: blue; } }
        }
      `,
    });
  });
});

describe('moves a rule nested in a rule of an at-rule with that rule', () => {
  test('through a nested at-rule, to critical', () => {
    const css = dedent`
      @media (min-width: 1px) {
        .lily {
          color: green;
          @supports (display: grid) { .linaria { color: red; } }
        }
      }
    `;

    return expectCollected(css, { critical: css, other: '' });
  });

  test('through a nested at-rule, to other', () => {
    const css = dedent`
      @media (min-width: 1px) {
        .other {
          color: green;
          @supports (display: grid) { .linaria { color: red; } }
        }
      }
    `;

    return expectCollected(css, { critical: '', other: css });
  });

  test('a critical rule', () => {
    const css = dedent`
      @media (min-width: 1px) {
        .lily {
          color: green;
          .linaria { color: red; }
        }
      }
    `;

    return expectCollected(css, { critical: css, other: '' });
  });

  test('a rule of another class', () => {
    const css = dedent`
      @media (min-width: 1px) {
        .lily {
          color: green;
          .other { color: blue; }
        }
      }
    `;

    return expectCollected(css, { critical: css, other: '' });
  });
});
