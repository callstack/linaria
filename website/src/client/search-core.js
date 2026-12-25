// How the search matches and ranks, without the page around it.

/** @typedef {import('../types').SearchEntry} SearchEntry */
/** @typedef {import('../types').SearchHit} SearchHit */

const PAGE_SCORE = 100;
const HEADING_SCORE = 50;
const TEXT_SCORE = 1;

const EXCERPT_LENGTH = 160;
/** How much of the text the excerpt shows before the match, at most. */
const EXCERPT_LEAD = 60;

// It begins with a letter or a digit, so that a flag is found by its name
const WORD = /[\p{L}\p{N}][\p{L}\p{N}_-]*/gu;

/** @param {string} text */
const wordsOf = (text) =>
  Array.from(text.matchAll(WORD), ({ 0: word, index }) => ({
    word: word.toLowerCase(),
    index,
  }));

/**
 * @param {string} text
 * @param {number} at where the match is
 */
const excerptOf = (text, at) => {
  if (text.length <= EXCERPT_LENGTH) {
    return text;
  }

  let start = 0;
  if (at > EXCERPT_LEAD) {
    const space = text.indexOf(' ', at - EXCERPT_LEAD);
    start = space === -1 || space > at ? at : space + 1;
  }
  const before = start > 0 ? '…' : '';

  const room = EXCERPT_LENGTH - before.length;
  if (text.length - start <= room) {
    return before + text.slice(start);
  }
  const limit = start + room - 1;
  const space = text.lastIndexOf(' ', limit);
  return `${before}${text.slice(start, space > at ? space : limit)}…`;
};

/**
 * The entries that have, for every word of the query, a word that begins with
 * it. A match in the title of the page counts more than one in the heading,
 * and that more than one in the text.
 *
 * @param {SearchEntry[]} entries
 * @param {string} query
 * @param {number} [limit]
 * @returns {SearchHit[]}
 */
export const search = (entries, query, limit = 8) => {
  const wanted = wordsOf(query).map(({ word }) => word);
  if (wanted.length === 0) {
    return [];
  }

  return entries
    .flatMap(({ url, page, heading, text }) => {
      const pageWords = wordsOf(page);
      const headingWords = wordsOf(heading);
      const textWords = wordsOf(text);

      let score = 0;
      for (const start of wanted) {
        /** @param {{ word: string }} candidate */
        const matches = ({ word }) => word.startsWith(start);
        const wordScore =
          (pageWords.some(matches) ? PAGE_SCORE : 0) +
          (headingWords.some(matches) ? HEADING_SCORE : 0) +
          (textWords.some(matches) ? TEXT_SCORE : 0);
        if (wordScore === 0) {
          return [];
        }
        score += wordScore;
      }

      const first = textWords.find(({ word }) =>
        wanted.some((start) => word.startsWith(start))
      );
      const excerpt = excerptOf(text, first?.index ?? 0);
      return [{ score, hit: { url, page, heading, excerpt } }];
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ hit }) => hit);
};

/**
 * Whether a key press is the shortcut of the search, Command or Control with K.
 * A layout without Latin letters gives another letter for that key, and only
 * then its place on the keyboard decides: on Dvorak that place is T.
 *
 * @param {{ key?: string, code?: string, metaKey: boolean, ctrlKey: boolean, altKey: boolean, shiftKey: boolean }} event
 */
export const isSearchKey = ({
  key = '',
  code,
  metaKey,
  ctrlKey,
  altKey,
  shiftKey,
}) => {
  const isK =
    key.toLowerCase() === 'k' ||
    (code === 'KeyK' && !/^\p{Script=Latin}$/u.test(key));
  return isK && (metaKey || ctrlKey) && !altKey && !shiftKey;
};

/**
 * The keys that open the search, as the platform writes them.
 *
 * @param {string} platform `navigator.platform`
 */
export const keyHint = (platform) =>
  /^(Mac|iP)/.test(platform) ? '⌘K' : 'Ctrl K';
