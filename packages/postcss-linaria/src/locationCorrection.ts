/* eslint-disable no-param-reassign */
import type { TaggedTemplateExpression } from '@babel/types';
import type { Root, Position, Document, ChildNode, AnyNode } from 'postcss';

import { createPlaceholder } from './util';

const correctLocation = (
  node: TaggedTemplateExpression,
  loc: Position,
  baseIndentations: Map<number, string>,
  sourceAsString: string,
  prefixOffsets?: { lines: number; offset: number },
  kind: 'start' | 'end' = 'start'
): Position => {
  if (!node.quasi.loc || !node.quasi.range) {
    return loc;
  }

  const baseIndentation = baseIndentations?.get(loc.line)?.length ?? 0;
  const nodeLoc = node.quasi.loc;
  const nodeOffset = node.quasi.range[0];
  let lineOffset = nodeLoc.start.line - 1;
  let newOffset = loc.offset + nodeOffset + (kind === 'start' ? 1 : 0);
  let currentLine = 1;
  let columnOffset = nodeLoc.start.column + 1;

  if (prefixOffsets) {
    lineOffset += prefixOffsets.lines;
    newOffset += prefixOffsets.offset;
  }

  for (let i = 0; i < node.quasi.expressions.length; i++) {
    const expr = node.quasi.expressions[i];
    const previousQuasi = node.quasi.quasis[i];
    const nextQuasi = node.quasi.quasis[i + 1];

    if (
      expr &&
      expr.loc &&
      expr.range &&
      nextQuasi &&
      previousQuasi &&
      previousQuasi.loc &&
      nextQuasi.loc &&
      previousQuasi.range &&
      nextQuasi.range &&
      previousQuasi.range[1] < newOffset
    ) {
      const placeholderSize = createPlaceholder(
        i,
        sourceAsString,
        nextQuasi.range[0]
      ).length;
      const exprSize =
        nextQuasi.range[0] - previousQuasi.range[1] - placeholderSize;
      const exprStartLine = previousQuasi.loc.end.line;
      const exprEndLine = nextQuasi.loc.start.line;
      newOffset += exprSize;
      lineOffset += exprEndLine - exprStartLine;

      if (currentLine !== exprEndLine) {
        currentLine = exprEndLine;
        if (exprStartLine === exprEndLine) {
          columnOffset = exprSize;
        } else {
          columnOffset =
            nextQuasi.loc.start.column -
            previousQuasi.loc.end.column -
            placeholderSize;
        }
      } else {
        columnOffset += exprSize;
      }
    }
  }

  let indentationOffset = 0;

  if (baseIndentations) {
    for (let i = 1; i <= loc.line; i++) {
      indentationOffset += baseIndentations.get(i)?.length ?? 0;
    }
  }

  loc.line += lineOffset;
  if (loc.line === currentLine) {
    loc.column += columnOffset;
  }
  loc.column += baseIndentation;

  loc.offset = newOffset + indentationOffset;

  return loc;
};

/**
 * Computes the re-indented string of a given string on a given line
 * @param {string} value Value to re-indent
 * @param {number} lineNumber Current line number of the value
 * @param {Map=} baseIndentations Indentation map
 * @return {string}
 */
function computeCorrectedString(
  value: string,
  lineNumber: number,
  baseIndentations?: Map<number, string>
): string {
  if (!value.includes('\n')) {
    const baseIndentation = baseIndentations?.get(lineNumber);
    if (baseIndentation !== undefined) {
      return baseIndentation + value;
    }
    return value;
  }

  const lines = value.split('\n');
  const rawLines: string[] = [];

  if (lines[0] !== undefined) {
    rawLines.push(lines[0]);
  }

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (line !== undefined) {
      const currentLineNumber = lineNumber + i;
      const baseIndentation = baseIndentations?.get(currentLineNumber);

      if (baseIndentation !== undefined) {
        rawLines.push(baseIndentation + line);
      } else {
        rawLines.push(line);
      }
    }
  }

  return rawLines.join('\n');
}

/**
 * Counts the line breaks in a raw string.
 * @param {*} value Raw string; anything else counts as no line breaks
 * @return {number}
 */
const countNewlines = (value: unknown): number =>
  typeof value === 'string' ? value.split('\n').length - 1 : 0;

/**
 * Reads the source text of a node's field.
 *
 * Reads `raws[key].raw` rather than the property itself: PostCSS strips
 * comments out of `selector`, `value` and `params`, and a comment placeholder
 * there is all that is left of an interpolation classified as a ruleset.
 * @param {T} node Node to read the field of
 * @param {string} key Field to read
 * @return {*}
 */
function getRawField<T extends AnyNode>(
  node: T,
  key: 'selector' | 'value' | 'params'
): unknown {
  const raws = node.raws as Record<string, { raw?: string } | undefined>;
  return raws[key]?.raw ?? node[key as keyof T];
}

/**
 * Computes the re-indented value of a given node's raw value.
 * @param {T} node Node to re-indent raw value of
 * @param {string} key Raw value key to re-indent
 * @param {number} lineOffset Number of lines between the start of the node
 * and the start of the value
 * @param {Map=} baseIndentations Indentation map
 * @return {string|null}
 */
function computeCorrectedRawValue<T extends AnyNode>(
  node: T,
  key: 'selector' | 'value' | 'params',
  lineOffset: number,
  baseIndentations?: Map<number, string>
): string | null {
  const value = getRawField(node, key);

  if (typeof value !== 'string' || !node.source?.start) {
    return null;
  }

  return computeCorrectedString(
    value,
    node.source.start.line + lineOffset,
    baseIndentations
  );
}

/**
 * Computes the before/after strings from the original source for
 * restoration later when stringifying.
 * @param {Document|Root|ChildNode} node Node to compute strings for
 * @param {Map} baseIndentations Map of base indentations by line
 * @return {void}
 */
function computeBeforeAfter(
  node: Document | Root | ChildNode,
  baseIndentations: Map<number, string>
): void {
  const { before } = node.raws;
  if (
    before &&
    (before.includes('\n') ||
      (node.parent?.type === 'root' &&
        node.source?.start &&
        node.source.start.column === before.length + 1)) &&
    node.source?.start
  ) {
    const numBeforeLines = before.split('\n').length - 1;
    const corrected = computeCorrectedString(
      before,
      node.source.start.line - numBeforeLines,
      baseIndentations
    );
    node.raws.linariaBefore = corrected;
  }

  if (
    node.type === 'comment' &&
    node.text.includes('\n') &&
    node.source?.start
  ) {
    const corrected = computeCorrectedString(
      node.text,
      node.source.start.line,
      baseIndentations
    );
    node.raws.linariaText = corrected;
  }

  if (node.type === 'root' && node.nodes.length === 0) {
    // A template without nodes is all `after`, from the start of its first
    // line, so that line takes its own base indentation as well.
    const after = node.raws.after ?? '';
    const corrected = computeCorrectedString(after, 1, baseIndentations);
    node.raws.linariaAfter = after.includes('\n')
      ? (baseIndentations.get(1) ?? '') + corrected
      : corrected;
  } else if (
    node.raws.after &&
    node.raws.after.includes('\n') &&
    node.source?.end
  ) {
    // `after` ends where the node ends: on the line of the closing `}` of a
    // rule or at-rule, and on the last line of the template text for the root
    // (PostCSS sets the end of the root at the end of the input).
    const numAfterLines = node.raws.after.split('\n').length - 1;
    node.raws.linariaAfter = computeCorrectedString(
      node.raws.after,
      node.source.end.line - numAfterLines,
      baseIndentations
    );
  }

  if (
    node.raws.between &&
    node.raws.between.includes('\n') &&
    node.source?.start
  ) {
    // `between` follows the selector of a rule, the name and params of an
    // at-rule and the prop of a declaration.
    let betweenOffset = 0;
    if (node.type === 'rule') {
      betweenOffset = countNewlines(getRawField(node, 'selector'));
    } else if (node.type === 'atrule') {
      betweenOffset =
        countNewlines(node.raws.afterName) +
        countNewlines(getRawField(node, 'params'));
    }

    const corrected = computeCorrectedString(
      node.raws.between,
      node.source.start.line + betweenOffset,
      baseIndentations
    );

    node.raws.linariaBetween = corrected;
  }

  if (
    node.type === 'atrule' &&
    typeof node.raws.afterName === 'string' &&
    node.raws.afterName.includes('\n') &&
    node.source?.start
  ) {
    const corrected = computeCorrectedString(
      node.raws.afterName,
      node.source.start.line,
      baseIndentations
    );

    node.raws.linariaAfterName = corrected;
  }

  if (node.type === 'rule' && node.selector.includes('\n')) {
    const rawValue = computeCorrectedRawValue(
      node,
      'selector',
      0,
      baseIndentations
    );

    if (rawValue !== null) {
      (node.raws as unknown as Record<string, unknown>).linariaSelector =
        rawValue;
    }
  }

  if (node.type === 'decl' && node.value.includes('\n')) {
    // The value follows the prop and the `between` raw, which holds the colon
    // and any spaces and comments around it.
    const rawValue = computeCorrectedRawValue(
      node,
      'value',
      countNewlines(node.raws.between),
      baseIndentations
    );

    if (rawValue !== null) {
      (node.raws as unknown as Record<string, unknown>).linariaValue = rawValue;
    }
  }

  if (node.type === 'atrule' && node.params.includes('\n')) {
    // The params follow the name and the `afterName` raw.
    const rawValue = computeCorrectedRawValue(
      node,
      'params',
      countNewlines(node.raws.afterName),
      baseIndentations
    );

    if (rawValue !== null) {
      (node.raws as unknown as Record<string, unknown>).linariaParams =
        rawValue;
    }
  }
}

/**
 * Creates an AST walker/visitor for correcting PostCSS AST locations to
 * those in the original JavaScript document.
 * @param {TaggedTemplateExpression} expr Expression the original source came
 * from
 * @return {Function}
 */
export function locationCorrectionWalker(
  expr: TaggedTemplateExpression,
  sourceAsString: string
): (node: Document | Root | ChildNode) => void {
  return (node: Document | Root | ChildNode): void => {
    const root = node.root();
    const baseIndentations = root.raws.linariaBaseIndentations;

    if (baseIndentations) {
      computeBeforeAfter(node, baseIndentations);
    }

    if (node.source?.start) {
      node.source.start = correctLocation(
        expr,
        node.source.start,
        baseIndentations,
        sourceAsString,
        root.raws.linariaPrefixOffsets,
        'start'
      );
    }
    if (node.source?.end) {
      node.source.end = correctLocation(
        expr,
        node.source.end,
        baseIndentations,
        sourceAsString,
        root.raws.linariaPrefixOffsets,
        'end'
      );
    }
  };
}
