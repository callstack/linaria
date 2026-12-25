// Lays out the CSS that the build emits, which comes without line breaks.

// Strings and brackets are taken whole: a `;` or a `{` inside them ends nothing
const STRING = String.raw`"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'`;
const TOKEN = new RegExp(
  String.raw`[{};]|(?:${STRING}|\((?:${STRING}|[^()"'])*\)|[^{};"'])+`,
  'g'
);

/** @param {string} declaration */
const formatDeclaration = (declaration) =>
  declaration.startsWith('@')
    ? declaration
    : declaration.replace(/\s*:\s*/, ': ');

/**
 * One declaration a line, two spaces of indent a level.
 *
 * @param {string} css
 * @returns {string}
 */
export const formatCss = (css) => {
  /** @type {string[]} */
  const lines = [];
  let depth = 0;
  let text = '';

  /** @param {string} line */
  const write = (line) => lines.push('  '.repeat(depth) + line);
  const endDeclaration = () => {
    if (text !== '') {
      write(`${formatDeclaration(text)};`);
      text = '';
    }
  };

  for (const [token] of css.matchAll(TOKEN)) {
    if (token === '{') {
      write(`${text} {`);
      text = '';
      depth += 1;
    } else if (token === '}') {
      endDeclaration();
      depth -= 1;
      write('}');
    } else if (token === ';') {
      endDeclaration();
    } else {
      text = token.trim();
    }
  }
  endDeclaration();
  return lines.join('\n');
};
