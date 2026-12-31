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

const getExpressionStartInLine = (
  line: string,
  indexAfterExpressionInLine: number
) => {
  let depth = 0;

  for (let i = indexAfterExpressionInLine - 1; i >= 0; i -= 1) {
    if (line[i] === '}') {
      depth += 1;
    } else if (line[i] === '{') {
      depth -= 1;
      if (depth === 0) {
        return line[i - 1] === '$' ? i - 1 : -1;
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
      const prevExprStart = getExpressionStartInLine(prelude, i + 1);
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
  line: string,
  indexAfterExpressionInLine: number
) => {
  const exprStart = getExpressionStartInLine(line, indexAfterExpressionInLine);
  if (exprStart === -1) {
    return null;
  }

  const beforeExpr = line.slice(0, exprStart);
  let segmentStart = 0;
  for (let i = beforeExpr.length - 1; i >= 0; i -= 1) {
    const ch = beforeExpr[i];
    if (ch === '}') {
      const prevExprStart = getExpressionStartInLine(beforeExpr, i + 1);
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

  return beforeExpr.slice(segmentStart);
};

const hasSelectorPrefix = (prelude: string) => /[.#:[="'_-]$/.test(prelude);

const hasSelectorPrefixOrAtRule = (
  line: string,
  indexAfterExpressionInLine: number
) => {
  const prelude = getExpressionPrelude(line, indexAfterExpressionInLine);
  if (prelude === null) {
    return false;
  }

  return (
    hasSelectorPrefix(prelude) ||
    isInsideNonSelectorFunctionalPseudo(prelude) ||
    /^\s*@/.test(prelude)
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
  const { line, indexAfterExpressionInLine } = getLine(
    sourceAsString,
    indexAfterExpression
  );
  if (hasSelectorPrefixOrAtRule(line, indexAfterExpressionInLine)) {
    return false;
  }
  return hasSelectorBlock(line.slice(indexAfterExpressionInLine));
};

const isProperty = (sourceAsString: string, indexAfterExpression: number) => {
  if (sourceAsString[indexAfterExpression] !== ':') {
    return false;
  }
  const { line, indexAfterExpressionInLine } = getLine(
    sourceAsString,
    indexAfterExpression
  );
  const prelude = getExpressionPrelude(line, indexAfterExpressionInLine);
  if (
    prelude !== null &&
    hasSelectorPrefix(prelude) &&
    hasSelectorBlock(line.slice(indexAfterExpressionInLine))
  ) {
    return false;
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
