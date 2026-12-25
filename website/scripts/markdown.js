import GithubSlugger from 'github-slugger';
import { Marked, Renderer } from 'marked';

import { highlight } from './highlight.js';

/** @typedef {import('marked').MarkedToken} MarkedToken */
/** @typedef {import('marked').Token} Token */
/** @typedef {import('../src/types').Heading} Heading */
/** @typedef {import('../src/types').Rendered} Rendered */
/** @typedef {import('../src/types').Section} Section */

/** @type {Record<string, string>} */
const CHARACTERS = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
};

/** @param {string} text */
const decodeEntities = (text) =>
  text.replace(/&(?:amp|lt|gt|quot|#39);/g, (entity) => CHARACTERS[entity]);

/**
 * The text a reader sees, with a space after every block.
 *
 * @param {Token[]} tokens
 * @returns {string}
 */
const rawTextOf = (tokens) =>
  /** @type {MarkedToken[]} */ (tokens)
    .map((token) => {
      switch (token.type) {
        case 'codespan':
        case 'escape':
          return token.text;
        case 'code':
          return `${token.text} `;
        case 'text':
          // With tokens inside it is the text of a list item, a block
          return token.tokens
            ? `${rawTextOf(token.tokens)} `
            : decodeEntities(token.text);
        case 'strong':
        case 'em':
        case 'del':
        case 'link':
          return rawTextOf(token.tokens);
        case 'heading':
        case 'paragraph':
        case 'blockquote':
        case 'list_item':
          return `${rawTextOf(token.tokens)} `;
        case 'list':
          return rawTextOf(token.items);
        case 'table':
          return [token.header, ...token.rows]
            .flat()
            .map((cell) => `${rawTextOf(cell.tokens)} `)
            .join('');
        case 'br':
          return ' ';
        default:
          // Tags, images, rules and the like have no text
          return '';
      }
    })
    .join('');

/** @param {Token[]} tokens */
export const textOf = (tokens) => rawTextOf(tokens).replace(/\s+/g, ' ').trim();

/** @param {string} html */
const isComment = (html) => html.replace(/<!--.*?-->/gs, '').trim() === '';

/**
 * What a document leaves to its reader: `resolveLink` and `resolveImage` give
 * the address to write, `onRawHtml` hears of every piece of HTML that is not a
 * comment.
 *
 * @typedef {object} Options
 * @property {(href: string) => string} [resolveLink]
 * @property {(href: string) => string} [resolveImage]
 * @property {(html: string) => void} [onRawHtml]
 */

/**
 * Renders a document of `docs/`. Its first heading is the title and is not a
 * part of `html`. Every later `#` heading goes one level down, and so does
 * what is under it. Raw HTML is left out: GitHub cleans it before it shows it,
 * and the site would publish it as it is.
 *
 * @param {string} source
 * @param {Options} [options]
 * @returns {Rendered}
 */
export const renderMarkdown = (
  source,
  { resolveLink, resolveImage, onRawHtml } = {}
) => {
  const slugger = new GithubSlugger();
  /** @type {{ id: string, text: string } | undefined} */
  let title;
  /** @type {Map<Token, Heading>} */
  const headings = new Map();
  let shift = 0;

  const marked = new Marked({
    gfm: true,
    renderer: {
      code({ text, lang }) {
        const language = lang?.trim().split(/\s+/)[0].toLowerCase();
        // It may scroll sideways, and the keyboard scrolls what has the focus
        return `<pre tabindex="0"><code>${highlight(
          text,
          language
        )}</code></pre>\n`;
      },
      heading(token) {
        const heading = headings.get(token);
        if (!heading) {
          return ''; // the title
        }
        const { depth, id } = heading;
        const content = this.parser.parseInline(token.tokens);
        return `<h${depth} id="${id}">${content}</h${depth}>\n`;
      },
      html() {
        return '';
      },
      table(token) {
        // The box scrolls a wide table: a table that did so itself would lose
        // its meaning to screen readers
        const table = Renderer.prototype.table.call(this, token);
        return `<div tabindex="0" role="region" aria-label="Table">${table}</div>\n`;
      },
    },
  });

  const tokens = marked.lexer(source);
  marked.walkTokens(tokens, (token) => {
    if (token.type === 'link' && resolveLink) {
      // eslint-disable-next-line no-param-reassign -- marked's way to change a token
      token.href = resolveLink(token.href);
    }
    if (token.type === 'image' && resolveImage) {
      // eslint-disable-next-line no-param-reassign -- as above
      token.href = resolveImage(token.href);
    }
    if (token.type === 'html' && !isComment(token.raw)) {
      onRawHtml?.(token.raw.trim());
    }
    if (token.type !== 'heading') {
      return;
    }
    const text = textOf(token.tokens ?? []);
    const id = slugger.slug(text);
    if (!title) {
      title = { id, text };
      return;
    }
    if (token.depth === 1) {
      shift = 1;
    }
    const depth = /** @type {Heading['depth']} */ (
      Math.min(token.depth + shift, 6)
    );
    headings.set(token, { depth, id, text });
  });

  /** @type {{ id: string | null, heading: string, tokens: Token[] }[]} */
  const sections = [{ id: null, heading: title?.text ?? '', tokens: [] }];
  for (const token of tokens) {
    const heading = headings.get(token);
    if (heading && heading.depth <= 3) {
      sections.push({ id: heading.id, heading: heading.text, tokens: [] });
    } else if (heading || token.type !== 'heading') {
      sections[sections.length - 1].tokens.push(token);
    }
  }

  return {
    title: title?.text ?? '',
    titleId: title?.id ?? '',
    html: marked.parser(tokens),
    headings: [...headings.values()],
    sections: sections.map((section) => ({
      id: section.id,
      heading: section.heading,
      text: textOf(section.tokens),
    })),
  };
};
