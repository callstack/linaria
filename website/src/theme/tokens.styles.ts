import { css } from '@linaria/core';

import { dark, light } from './palette.js';

const kebab = (key: string) =>
  key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

const variables = (palette: typeof light) =>
  Object.entries(palette)
    .map(([key, value]) => `--${kebab(key)}: ${value};`)
    .join('\n');

const lightTheme = `color-scheme: light;\n${variables(light)}`;
const darkTheme = `color-scheme: dark;\n${variables(dark)}`;

export const tokens = css`
  :global() {
    :root {
      ${lightTheme}

      --display: 'Newsreader', 'Iowan Old Style', Georgia, serif;
      --text: 'Instrument Sans', system-ui, sans-serif;
      --mono: 'JetBrains Mono', ui-monospace, Menlo, monospace;

      /* The names that Shiki's theme of CSS variables reads */
      --code-foreground: var(--ink);
      --code-token-keyword: var(--code-keyword);
      --code-token-string: var(--code-string);
      --code-token-string-expression: var(--code-string);
      --code-token-constant: var(--code-property);
      --code-token-function: var(--ink);
      --code-token-parameter: var(--ink);
      --code-token-comment: var(--code-comment);
      --code-token-punctuation: var(--ink);
      --code-token-link: var(--accent);
      --code-token-inserted: var(--code-inserted);
      --code-token-deleted: var(--code-deleted);
      --code-token-changed: var(--code-changed);
    }

    /* The system decides until the visitor uses the switch */
    @media (prefers-color-scheme: dark) {
      :root:not([data-theme='light']) {
        ${darkTheme}
      }
    }

    :root[data-theme='dark'] {
      ${darkTheme}
    }
  }
`;
