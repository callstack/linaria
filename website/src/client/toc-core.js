// Which section of a document is being read, without the page around it.

/**
 * How far below the upper edge of the window the reader is taken to read. A
 * followed link puts its heading at that edge, and a subheading right below it
 * is only 70 px away: a line as low as that would mark the subheading instead.
 */
const LINE = 60;

/**
 * The height, from the upper edge of the window, that a heading has to pass for
 * its section to be the one being read. The headings of the last screen never
 * come up there, so at the end of the page all that are in view have passed.
 *
 * @param {{ scrolled: number, windowHeight: number, pageHeight: number }} page
 */
export const readingLine = ({ scrolled, windowHeight, pageHeight }) => {
  // Browsers scroll by parts of a pixel and round the heights
  const atEnd = scrolled > 0 && scrolled + windowHeight >= pageHeight - 1;
  return atEnd ? windowHeight : LINE;
};

/**
 * @param {number[]} tops where the headings are in the window, from top to bottom
 * @param {number} line
 * @returns {number | null} the index of the section, null before the first one
 */
export const currentSection = (tops, line) => {
  const index = tops.findLastIndex((top) => top <= line);
  return index === -1 ? null : index;
};
