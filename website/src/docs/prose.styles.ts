import { css } from '@linaria/core';

/** The article. Its HTML comes from Markdown and has no classes of ours. */
export const prose = css`
  overflow-wrap: break-word;

  /* A paragraph right under the title is the lead */
  & > p:first-child {
    color: var(--soft);
    font-size: 19.5px;
    max-width: 34em;
  }

  p,
  ul,
  ol {
    margin: 0 0 16px;
    max-width: 41em;
  }

  ul,
  ol {
    padding-left: 24px;
  }

  li {
    margin-bottom: 6px;
  }

  li::marker {
    color: var(--muted);
  }

  li > ul,
  li > ol {
    margin: 6px 0 0;
  }

  h2,
  h3 {
    font-family: var(--display);
    font-weight: 400;
    line-height: 1.2;
  }

  h2 {
    font-size: 30px;
    margin: 46px 0 12px;
  }

  h3 {
    font-size: 23px;
    margin: 34px 0 10px;
  }

  h4,
  h5,
  h6 {
    font-size: 17px;
    font-weight: 600;
    margin: 26px 0 8px;
  }

  /* Ink with a coloured line: the accent is too pale on a panel */
  a {
    text-decoration: underline;
    text-decoration-color: var(--accent);
    text-decoration-thickness: 1px;
    text-underline-offset: 0.2em;
  }

  a:hover {
    text-decoration-thickness: 2px;
  }

  code {
    background: var(--panel);
    border-radius: 2px;
    font-size: 0.86em;
    padding: 2px 6px;
  }

  :is(h2, h3, h4, h5, h6) code {
    background: none;
    padding: 0;
  }

  /* theme.test.js checks the contrast of code on the sheet */
  pre {
    background: var(--sheet);
    border: 1px solid var(--line);
    font-size: 13px;
    line-height: 1.7;
    overflow-x: auto;
    /* On the right, room to scroll the code out from under the copy button */
    padding: 18px 84px 18px 20px;
    tab-size: 2;
  }

  pre code {
    background: none;
    font-size: inherit;
    padding: 0;
  }

  blockquote {
    background: var(--panel);
    border-left: 2px solid var(--accent);
    margin: 18px 0 22px;
    max-width: 41em;
    padding: 14px 20px;
  }

  /* A quote with a paragraph is a note. One that has only code, as a type
     definition, gets no label. */
  blockquote:has(> p)::before {
    content: 'Note';
    display: block;
    font: 500 10px var(--mono);
    letter-spacing: 0.12em;
    margin-bottom: 4px;
    text-transform: uppercase;
  }

  blockquote p {
    font-size: 15.5px;
    margin: 0;
  }

  /* The box around a code block: the quote has its own padding */
  blockquote > div:first-child {
    margin-top: 0;
  }

  blockquote > div:last-child {
    margin-bottom: 0;
  }

  blockquote code {
    background: var(--sheet);
  }

  /* The box around a table, which scrolls when the table is wide */
  div:has(> table) {
    margin: 18px 0 22px;
    overflow-x: auto;
  }

  table {
    border-collapse: collapse;
    font-size: 15.5px;
  }

  th,
  td {
    border-bottom: 1px solid var(--line);
    padding: 8px 24px 8px 0;
    text-align: left;
    vertical-align: top;
  }

  th {
    font-weight: 600;
  }
`;
