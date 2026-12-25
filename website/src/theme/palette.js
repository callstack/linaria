// The colours of both themes. Plain JS, so that Node can import it: the tests
// check the contrast of the text.

/**
 * @typedef {object} Palette
 * @property {string} paper
 * @property {string} sheet
 * @property {string} panel
 * @property {string} ink
 * @property {string} soft
 * @property {string} muted
 * @property {string} line
 * @property {string} accent
 * @property {string} leaf
 * @property {string} codeKeyword
 * @property {string} codeString
 * @property {string} codeProperty
 * @property {string} codeType
 * @property {string} codeComment
 * @property {string} codeInserted
 * @property {string} codeDeleted
 * @property {string} codeChanged
 * @property {string} travelBg
 * @property {string} travelText
 */

/** The ornament of the landing page is the accent at this opacity. */
export const ORNAMENT_OPACITY = 0.07;

/** @type {Palette} */
export const light = {
  paper: '#faf5ec',
  sheet: '#fffdf8',
  panel: '#f3ebde',
  ink: '#2a1a2c',
  soft: '#58485c',
  muted: '#78687c',
  line: '#d9ccbd',
  accent: '#b24592',
  leaf: '#47693a',
  codeKeyword: '#b24592',
  codeString: '#47693a',
  codeProperty: '#8a4a1c',
  codeType: '#7a5a94',
  codeComment: '#78687c',
  codeInserted: '#47693a',
  codeDeleted: '#b24592',
  codeChanged: '#8a4a1c',
  travelBg: 'rgba(178, 69, 146, 0.11)',
  travelText: '#8f2f72',
};

/** @type {Palette} */
export const dark = {
  paper: '#1d131f',
  sheet: '#261a29',
  panel: '#2f2132',
  ink: '#f3eae0',
  soft: '#cbbccb',
  muted: '#a594a8',
  line: '#48384b',
  accent: '#d069ae',
  leaf: '#a3c48f',
  codeKeyword: '#d069ae',
  codeString: '#a3c48f',
  codeProperty: '#e0a878',
  codeType: '#c3a3df',
  codeComment: '#a594a8',
  codeInserted: '#a3c48f',
  codeDeleted: '#d069ae',
  codeChanged: '#e0a878',
  travelBg: 'rgba(208, 105, 174, 0.18)',
  travelText: '#f0a3d6',
};
