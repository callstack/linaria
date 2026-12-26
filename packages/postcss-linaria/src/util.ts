const getLine = (sourceAsString: string, indexAfterExpression: number) => {
  const begginningOfLineIndex =
    sourceAsString.lastIndexOf('\n', indexAfterExpression) || 0;
  const endOfLineIndex =
    sourceAsString.indexOf('\n', indexAfterExpression - 1) || Infinity;
  const indexAfterExpressionInLine =
    indexAfterExpression - begginningOfLineIndex;
  return {
    line: sourceAsString.substring(begginningOfLineIndex, endOfLineIndex + 1),
    indexAfterExpressionInLine,
  };
};

const isSelector = (sourceAsString: string, indexAfterExpression: number) => {
  const { line } = getLine(sourceAsString, indexAfterExpression);
  const isSingleLineRule =
    line.indexOf('{', indexAfterExpression) > 0 &&
    line.indexOf('}', indexAfterExpression) > 0;
  return isSingleLineRule || /\{\r?\n$/.test(line);
};

const isProperty = (sourceAsString: string, indexAfterExpression: number) => {
  return sourceAsString[indexAfterExpression] === ':';
};

// no ':' or '{' on the line
const isRuleSet = (sourceAsString: string, indexAfterExpression: number) => {
  const { line: possibleRuleset, indexAfterExpressionInLine } = getLine(
    sourceAsString,
    indexAfterExpression
  );
  const hasCurlyBraceAfterExpression =
    possibleRuleset.indexOf('{', indexAfterExpressionInLine) > 0;
  const hasCommmaAfterExpression =
    possibleRuleset.indexOf(',', indexAfterExpressionInLine) > 0;

  // check if possible ruleset has ':' and outside of the func args if expression has a func
  // i.e. avoid false postivive for `${func({ key: value })}
  const indexOfOpenParenthesis = possibleRuleset.indexOf('(');
  const indexOfClosedParenthesis = possibleRuleset.indexOf(')');
  const hasFuncInExpression =
    indexOfOpenParenthesis > 0 && indexOfClosedParenthesis > 0;
  let hasColonOutsideOfExpression = possibleRuleset.includes(':');
  if (hasFuncInExpression) {
    hasColonOutsideOfExpression =
      possibleRuleset.lastIndexOf(':', indexOfOpenParenthesis) > 0 ||
      possibleRuleset.indexOf(':', indexOfClosedParenthesis) > 0;
  }

  return !(
    hasColonOutsideOfExpression ||
    hasCurlyBraceAfterExpression ||
    hasCommmaAfterExpression
  );
};

export const placeholderText = 'pcss-lin';

// Ends the index of a placeholder when the source continues with a digit, so
// that `${a}80` becomes `pcss-lin0z80` and not `pcss-lin080`. A `z` in the
// source needs it too, or it would be taken for the terminator.
export const indexTerminator = 'z';

const terminatedCharacterPattern = new RegExp(`[\\d${indexTerminator}]`);

// Closed comments, and the tokens in which a `/*` does not open a comment:
// escapes, strings and unquoted urls.
const closedTokenPattern =
  /\\[\s\S]|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|url\([^"'()]*\)|\/\*[\s\S]*?\*\//g;

export const endsInsideComment = (css: string): boolean =>
  css.replace(closedTokenPattern, ' ').includes('/*');

export const createPlaceholder = (
  i: number,
  sourceAsString: string,
  indexAfterExpression: number,
  isInsideComment = false
): string => {
  const nextCharacter = sourceAsString.charAt(indexAfterExpression);
  const index = terminatedCharacterPattern.test(nextCharacter)
    ? `${i}${indexTerminator}`
    : `${i}`;

  if (isSelector(sourceAsString, indexAfterExpression)) {
    return `.${placeholderText}${index}`;
  }
  if (isProperty(sourceAsString, indexAfterExpression)) {
    return `--${placeholderText}${index}`;
  }
  // comments don't nest, the end of the placeholder would close the outer one
  if (!isInsideComment && isRuleSet(sourceAsString, indexAfterExpression)) {
    return `/* ${placeholderText}:${i} */`;
  }

  // assume it's a property value or part of another string;
  return `${placeholderText}${index}`;
};
