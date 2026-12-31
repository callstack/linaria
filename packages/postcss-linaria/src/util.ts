const getLine = (sourceAsString: string, indexAfterExpression: number) => {
  const lastNewlineIndex = sourceAsString.lastIndexOf(
    '\n',
    indexAfterExpression
  );
  const beginningOfLineIndex = lastNewlineIndex === -1 ? 0 : lastNewlineIndex;
  const nextNewlineIndex = sourceAsString.indexOf(
    '\n',
    indexAfterExpression - 1
  );
  const endOfLineIndex = nextNewlineIndex === -1 ? Infinity : nextNewlineIndex;
  const indexAfterExpressionInLine =
    indexAfterExpression - beginningOfLineIndex;
  return {
    line: sourceAsString.substring(beginningOfLineIndex, endOfLineIndex + 1),
    indexAfterExpressionInLine,
  };
};

const getExpressionStart = (
  sourceAsString: string,
  indexAfterExpression: number
) => {
  let depth = 0;

  for (let i = indexAfterExpression - 1; i >= 0; i -= 1) {
    if (sourceAsString[i] === '}') {
      depth += 1;
    } else if (sourceAsString[i] === '{') {
      depth -= 1;
      if (depth === 0) {
        return sourceAsString[i - 1] === '$' ? i - 1 : -1;
      }
    }
  }

  return -1;
};

const isInsideNonSelectorFunctionalPseudo = (prelude: string) => {
  let parenDepth = 0;
  let argsOutsideExprs = '';

  for (let i = prelude.length - 1; i >= 0; i -= 1) {
    const ch = prelude[i];
    if (ch === '}') {
      const prevExprStart = getExpressionStart(prelude, i + 1);
      if (prevExprStart !== -1) {
        i = prevExprStart;
      }
    } else if (ch === ')') {
      parenDepth += 1;
    } else if (ch === '(') {
      if (parenDepth > 0) {
        parenDepth -= 1;
      } else {
        if (!/:(?:nth-[a-z-]+|lang|dir)\($/.test(prelude.slice(0, i + 1))) {
          return false;
        }
        return !/(?:^|\s)of(?:\s|$)/.test(argsOutsideExprs);
      }
    } else if (parenDepth === 0) {
      argsOutsideExprs = ch + argsOutsideExprs;
    }
  }

  return false;
};

const getExpressionPrelude = (
  sourceAsString: string,
  indexAfterExpression: number
) => {
  const exprStart = getExpressionStart(sourceAsString, indexAfterExpression);
  if (exprStart === -1) {
    return null;
  }

  let segmentStart = 0;
  for (let i = exprStart - 1; i >= 0; i -= 1) {
    const ch = sourceAsString[i];
    if (ch === '}') {
      const prevExprStart = getExpressionStart(sourceAsString, i + 1);
      if (prevExprStart !== -1) {
        i = prevExprStart;
      } else {
        segmentStart = i + 1;
        break;
      }
    } else if (ch === '`' || ch === '{' || ch === ';') {
      segmentStart = i + 1;
      break;
    }
  }

  return sourceAsString.slice(segmentStart, exprStart);
};

const hasSelectorPrefix = (prelude: string) => /[.#:[="'_-]$/.test(prelude);

const isAtRulePrelude = (prelude: string) =>
  /(?:^|\n)\s*@/.test(prelude.replace(/\/\*[\s\S]*?\*\//g, ''));

const hasSelectorPrefixOrAtRule = (
  sourceAsString: string,
  indexAfterExpression: number
) => {
  const prelude = getExpressionPrelude(sourceAsString, indexAfterExpression);
  if (prelude === null) {
    return false;
  }

  return (
    hasSelectorPrefix(prelude) ||
    isInsideNonSelectorFunctionalPseudo(prelude) ||
    isAtRulePrelude(prelude)
  );
};

const hasSelectorBlock = (restOfLine: string) => {
  let hasOpenBrace = false;
  let exprDepth = 0;

  for (let i = 0; i < restOfLine.length; i += 1) {
    if (exprDepth === 0 && restOfLine[i] === '\\') {
      i += 1;
    } else if (restOfLine[i] === '$' && restOfLine[i + 1] === '{') {
      exprDepth += 1;
      i += 1;
    } else if (exprDepth > 0) {
      if (restOfLine[i] === '{') {
        exprDepth += 1;
      } else if (restOfLine[i] === '}') {
        exprDepth -= 1;
      }
    } else if (restOfLine[i] === '`') {
      return false;
    } else if (restOfLine[i] === '{') {
      hasOpenBrace = true;
    } else if (restOfLine[i] === '}') {
      return hasOpenBrace;
    } else if (restOfLine[i] === ';' && !hasOpenBrace) {
      return false;
    }
  }

  return hasOpenBrace;
};

const isSelector = (sourceAsString: string, indexAfterExpression: number) => {
  if (hasSelectorPrefixOrAtRule(sourceAsString, indexAfterExpression)) {
    return false;
  }
  const { line, indexAfterExpressionInLine } = getLine(
    sourceAsString,
    indexAfterExpression
  );
  return hasSelectorBlock(line.slice(indexAfterExpressionInLine));
};

const isProperty = (sourceAsString: string, indexAfterExpression: number) => {
  if (sourceAsString[indexAfterExpression] !== ':') {
    return false;
  }
  const prelude = getExpressionPrelude(sourceAsString, indexAfterExpression);
  if (prelude !== null && hasSelectorPrefix(prelude)) {
    const { line, indexAfterExpressionInLine } = getLine(
      sourceAsString,
      indexAfterExpression
    );
    if (hasSelectorBlock(line.slice(indexAfterExpressionInLine))) {
      return false;
    }
  }
  return true;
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

export const createPlaceholder = (
  i: number,
  sourceAsString: string,
  indexAfterExpression: number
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
  if (isRuleSet(sourceAsString, indexAfterExpression)) {
    return `/* ${placeholderText}:${i} */`;
  }

  // assume it's a property value or part of another string;
  return `${placeholderText}${index}`;
};
