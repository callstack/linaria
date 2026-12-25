// Code highlighting for the docs and the landing page. The colours are the
// `--code-*` variables of src/theme/tokens.styles.ts, so they follow the theme.
import { createCssVariablesTheme, createHighlighter } from 'shiki';

import { escapeHtml } from './escape-html.js';

const LANGUAGES = [
  'js',
  'jsx',
  'ts',
  'tsx',
  'typescript',
  'css',
  'json',
  'sh',
  'bash',
  'html',
  'diff',
];

const theme = createCssVariablesTheme({ variablePrefix: '--code-' });
const highlighter = await createHighlighter({
  themes: [theme],
  langs: LANGUAGES,
});

/**
 * @param {string} code
 * @param {RegExp} marks
 */
const findMarks = (code, marks) =>
  [...code.matchAll(new RegExp(marks, `${marks.flags.replace('g', '')}g`))]
    .filter(([match]) => match !== '')
    .map(({ 0: match, index }) => ({
      start: index,
      end: index + match.length,
      alwaysWrap: true, // a match of one token is wrapped too
      properties: { class: 'travel' },
    }));

/**
 * The inner HTML of `<code>`. Code in a language that is not in the list is
 * escaped and nothing more: it gets neither colours nor marks.
 *
 * @param {string} code
 * @param {string | undefined} lang
 * @param {RegExp} [marks] every match is wrapped in `<span class="travel">`
 * @returns {string}
 */
export const highlight = (code, lang, marks) => {
  if (!lang || !LANGUAGES.includes(lang)) {
    return escapeHtml(code);
  }
  const html = highlighter.codeToHtml(code, {
    lang,
    theme: theme.name ?? '',
    decorations: marks ? findMarks(code, marks) : [],
    // Shiki gives up on a line after 500 ms and leaves the rest of it as one
    // token. A slow machine must build the same pages as a fast one.
    tokenizeTimeLimit: 0,
  });
  // Decorations need the lines that only the full `<pre><code>` has
  return html.slice(
    html.indexOf('<code>') + '<code>'.length,
    html.lastIndexOf('</code>')
  );
};
