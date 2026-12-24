import type {
  Stringifier as StringifierFn,
  Comment,
  Root,
  Document,
  AnyNode,
  Builder,
  Declaration,
  Rule,
  AtRule,
} from 'postcss';
import Stringifier from 'postcss/lib/stringifier';

import {
  getOriginalField,
  isOriginalField,
  isOriginalRaw,
} from './originalState';
import { indexTerminator, placeholderText } from './util';

const commentPlaceholderPattern = new RegExp(
  `/\\*\\s*${placeholderText}:(\\d+)\\s*\\*/`,
  'g'
);

// Matches one placeholder occurrence, together with the synthetic marker
// (`.` or `--`) `createPlaceholder` may have prefixed it with to keep it
// parseable in its original context. Global so that adjacent placeholders,
// as in an attribute selector like `[${a}][${b}]`, are all substituted. The
// terminator is there when a digit or a `z` follows the expression in the source.
const placeholderOccurrencePattern = new RegExp(
  `(?:\\.|--)?${placeholderText}(\\d+)${indexTerminator}?`,
  'g'
);

// The parse phase feeds the template's raw text into PostCSS, so backslashes
// that survive the round trip are already written the way the source writes
// them. A backtick is the only character that still needs attention: an
// unescaped one would end the surrounding template literal. A run of
// backslashes before it is even when the backtick is bare.
const backtickPattern = /(\\*)`/g;

const escapeBacktick = (value: string): string =>
  value.replace(backtickPattern, (_match, backslashes: string) =>
    backslashes.length % 2 === 0 ? `${backslashes}\\\`` : `${backslashes}\``
  );

interface FieldToken {
  isEscape: boolean;
  value: string;
}

const fieldTokenPattern =
  /\\(?:[0-9a-fA-F]{1,6}[ \t\r\n\f]?|[\s\S])|[^\\]+|\\$/g;
const maxTrackedTokenComparisons = 65_536;

const tokenizeField = (value: string): FieldToken[] =>
  Array.from(value.matchAll(fieldTokenPattern), ([token]) => ({
    isEscape: token.startsWith('\\'),
    value: token,
  }));

const tokensEqual = (
  first: FieldToken | undefined,
  second: FieldToken | undefined
): boolean =>
  first !== undefined &&
  second !== undefined &&
  first.isEscape === second.isEscape &&
  first.value === second.value;

const countEscapeTokens = (tokens: FieldToken[]): Map<string, number> =>
  tokens.reduce((counts, token) => {
    if (token.isEscape) {
      counts.set(token.value, (counts.get(token.value) ?? 0) + 1);
    }
    return counts;
  }, new Map<string, number>());

// A fixer exposes only its complete before/after strings. Comparing CSS escape
// tokens plus their unchanged neighbouring chunks identifies retained escapes
// without a character-sized diff. If an escape's count changes, its occurrences
// are ambiguous and remain fixer-owned. The bound prevents pathological fields
// with thousands of escapes from allocating a large LCS table; those safely
// fall back to treating every escape as fixer-owned.
const findRetainedEscapeTokens = (
  original: FieldToken[],
  changed: FieldToken[]
): boolean[] => {
  const retained = new Array<boolean>(changed.length).fill(false);
  if (original.length * changed.length > maxTrackedTokenComparisons) {
    return retained;
  }

  const originalEscapeCounts = countEscapeTokens(original);
  const changedEscapeCounts = countEscapeTokens(changed);
  const unambiguousEscapes = new Set<string>();
  originalEscapeCounts.forEach((count, escape) => {
    if (changedEscapeCounts.get(escape) === count) {
      unambiguousEscapes.add(escape);
    }
  });

  const columns = changed.length + 1;
  const lengths = new Uint16Array((original.length + 1) * columns);
  for (
    let originalIndex = original.length - 1;
    originalIndex >= 0;
    originalIndex -= 1
  ) {
    for (
      let changedIndex = changed.length - 1;
      changedIndex >= 0;
      changedIndex -= 1
    ) {
      const index = originalIndex * columns + changedIndex;
      lengths[index] = tokensEqual(
        original[originalIndex],
        changed[changedIndex]
      )
        ? (lengths[index + columns + 1] ?? 0) + 1
        : Math.max(lengths[index + columns] ?? 0, lengths[index + 1] ?? 0);
    }
  }

  let originalIndex = 0;
  let changedIndex = 0;
  while (originalIndex < original.length && changedIndex < changed.length) {
    const originalToken = original[originalIndex];
    const changedToken = changed[changedIndex];
    if (tokensEqual(originalToken, changedToken)) {
      retained[changedIndex] =
        changedToken?.isEscape === true &&
        unambiguousEscapes.has(changedToken.value);
      originalIndex += 1;
      changedIndex += 1;
    } else if (
      (lengths[(originalIndex + 1) * columns + changedIndex] ?? 0) >=
      (lengths[originalIndex * columns + changedIndex + 1] ?? 0)
    ) {
      originalIndex += 1;
    } else {
      changedIndex += 1;
    }
  }

  return retained;
};

const escapeChangedField = (value: string, originalValue?: string): string => {
  if (
    originalValue === undefined ||
    !originalValue.includes('\\') ||
    !value.includes('\\')
  ) {
    return value.replace(/\\/g, '\\\\').replace(/`/g, '\\`');
  }

  const originalTokens = tokenizeField(originalValue);
  const changedTokens = tokenizeField(value);
  const retained = findRetainedEscapeTokens(originalTokens, changedTokens);
  const escaped = changedTokens
    .map((token, index) =>
      token.isEscape && !retained[index]
        ? token.value.replace(/\\/g, '\\\\')
        : token.value
    )
    .join('');

  return escapeBacktick(escaped);
};

const rawValueFields = new Set(['params', 'selector', 'value']);

const substitutePlaceholders = (
  stringWithPlaceholders: string,
  expressions: string[],
  expressionPlaceholderPrefixes?: string[]
) => {
  if (!stringWithPlaceholders.includes(placeholderText) || !expressions) {
    return stringWithPlaceholders;
  }

  // A comment placeholder reaches this point when it sits inside a declaration
  // value rather than standing on its own as a comment node. Its `pcss-lin:0`
  // form has a colon where the pattern below expects the index, so it needs
  // its own pass.
  const substituted = stringWithPlaceholders.replace(
    commentPlaceholderPattern,
    (match, index: string) => expressions[Number(index)] ?? match
  );

  // if a match is 'pcss-lin10px', the greedy digit capture leaves the 'px' alone
  return substituted.replace(
    placeholderOccurrencePattern,
    (match, indexString: string) => {
      const index = Number(indexString);
      const expression = expressions[index];
      if (expression === undefined) {
        return match;
      }

      const matchedPrefix = match.slice(0, match.indexOf(placeholderText));
      const placeholderPrefix = expressionPlaceholderPrefixes?.[index];

      // Without parser metadata, preserve the historical behaviour. With it,
      // remove only a marker the parser itself added; an otherwise identical
      // `.` or `--` from the source belongs in the output.
      return placeholderPrefix === undefined ||
        matchedPrefix === placeholderPrefix
        ? expression
        : matchedPrefix + expression;
    }
  );
};

const escapeNodeField = (
  node: AnyNode,
  name: string,
  value: string
): string => {
  const currentValue = (node as unknown as Record<string, unknown>)[name];
  const originalValue = getOriginalField(node, name);
  const currentRaw = (node.raws as Record<string, unknown>)[name];
  const isSourceDerived =
    isOriginalField(node, name, currentValue) &&
    (!rawValueFields.has(name) || isOriginalRaw(node, name, currentRaw));
  if (isSourceDerived) return escapeBacktick(value);

  return escapeChangedField(
    value,
    typeof originalValue === 'string' && currentValue === value
      ? originalValue
      : undefined
  );
};

const escapeRawField = (node: AnyNode, name: string, value: string): string => {
  const currentValue = (node.raws as Record<string, unknown>)[name];
  return isOriginalRaw(node, name, currentValue)
    ? escapeBacktick(value)
    : escapeChangedField(value);
};

const restoreExpressions = (node: AnyNode, value: string): string =>
  substitutePlaceholders(
    value,
    node.root().raws.linariaTemplateExpressions,
    node.root().raws.linariaTemplateExpressionPrefixes
  );

/**
 * Stringifies PostCSS nodes while taking interpolated expressions
 * into account.
 */
class LinariaStringifier extends Stringifier {
  public override atrule(node: AtRule, semicolon?: boolean): void {
    let name = `@${escapeNodeField(node, 'name', node.name)}`;
    const params = node.params
      ? escapeNodeField(node, 'params', this.rawValue(node, 'params'))
      : '';

    const afterName = isOriginalRaw(node, 'afterName', node.raws.afterName)
      ? node.raws.linariaAfterName ?? node.raws.afterName
      : node.raws.afterName;
    if (typeof afterName === 'string') {
      name += escapeRawField(node, 'afterName', afterName);
    } else if (params) {
      name += ' ';
    }

    if (node.nodes) {
      this.block(node, name + params);
    } else {
      const between = escapeRawField(node, 'between', node.raws.between || '');
      const end = between + (semicolon ? ';' : '');
      this.builder(restoreExpressions(node, name + params + end), node);
    }
  }

  public override block(node: AtRule | Rule, start: string): void {
    const between = escapeRawField(
      node,
      'between',
      this.raw(node, 'between', 'beforeOpen')
    );
    this.builder(
      restoreExpressions(node, `${start}${between}{`),
      node,
      'start'
    );

    let after: string;
    if (node.nodes?.length) {
      this.body(node);
      after = this.raw(node, 'after', undefined);
    } else {
      after = this.raw(node, 'after', 'emptyBody');
    }

    if (after) this.builder(after);
    this.builder('}', node, 'end');
  }

  /** @inheritdoc */
  public override comment(node: Comment): void {
    const left = escapeRawField(
      node,
      'left',
      this.raw(node, 'left', 'commentLeft')
    );
    const text = escapeNodeField(
      node,
      'text',
      typeof node.raws.linariaText === 'string' &&
        isOriginalField(node, 'text', node.text)
        ? node.raws.linariaText
        : node.text
    );
    const right = escapeRawField(
      node,
      'right',
      this.raw(node, 'right', 'commentRight')
    );
    const value = `/*${left}${text}${right}*/`;
    this.builder(restoreExpressions(node, value), node);
  }

  /** @inheritdoc */
  public override decl(node: Declaration, semicolon?: boolean): void {
    const prop = escapeNodeField(node, 'prop', node.prop);
    const between = escapeRawField(
      node,
      'between',
      this.raw(node, 'between', 'colon')
    );
    const value = escapeNodeField(node, 'value', this.rawValue(node, 'value'));
    let string = prop + between + value;

    if (node.important) {
      const important = node.raws.important || ' !important';
      string += escapeRawField(node, 'important', important);
    }

    if (semicolon) string += ';';
    this.builder(restoreExpressions(node, string), node);
  }

  /** @inheritdoc */
  public override document(node: Document): void {
    if (node.nodes.length === 0) {
      this.builder(node.source?.input.css ?? '');
    } else {
      super.document(node);
    }
  }

  /** @inheritdoc */
  public override raw(
    node: AnyNode,
    own: string,
    detect: string | undefined
  ): string {
    if (
      own === 'before' &&
      node.raws.before &&
      node.raws.linariaBefore &&
      isOriginalRaw(node, own, node.raws.before)
    ) {
      return node.raws.linariaBefore;
    }
    if (
      own === 'after' &&
      node.raws.after &&
      node.raws.linariaAfter &&
      isOriginalRaw(node, own, node.raws.after)
    ) {
      return node.raws.linariaAfter;
    }
    if (
      own === 'between' &&
      node.raws.between &&
      node.raws.linariaBetween &&
      isOriginalRaw(node, own, node.raws.between)
    ) {
      return node.raws.linariaBetween;
    }
    // postcss 8.5 declares the result as `boolean | string`, 8.4 as `string`.
    // At runtime it is a boolean for the `semicolon` raw that the inherited
    // `body` reads, so `string` is only the signature that the calls in this
    // class rely on. The base result is returned unchanged.
    return super.raw(node, own, detect) as string;
  }

  /** @inheritdoc */
  public override rawValue(node: AnyNode, prop: string): string {
    const linariaProp = `linaria${prop[0]?.toUpperCase()}${prop.slice(1)}`;
    const currentValue = (node as unknown as Record<string, unknown>)[prop];
    const currentRaw = (node.raws as Record<string, unknown>)[prop];
    if (
      Object.prototype.hasOwnProperty.call(node.raws, linariaProp) &&
      isOriginalField(node, prop, currentValue) &&
      isOriginalRaw(node, prop, currentRaw)
    ) {
      return `${node.raws[linariaProp]}`;
    }

    // postcss 8.5 declares the result as `number | string`, 8.4 as `string`.
    // The base result is returned unchanged; the fields read through
    // `rawValue` (`params`, `value` and `selector`) are strings.
    return super.rawValue(node, prop) as string;
  }

  /** @inheritdoc */
  public override root(node: Root): void {
    this.builder(node.raws.codeBefore ?? '', node, 'start');

    this.body(node);

    // Here we want to recover any previously removed JS indentation
    // if possible. Otherwise, we use the `after` string as-is.
    const after = node.raws.linariaAfter ?? node.raws.after;
    if (after) {
      this.builder(after);
    }

    this.builder(node.raws.codeAfter ?? '', node, 'end');
  }

  public override rule(node: Rule): void {
    const selector = escapeNodeField(
      node,
      'selector',
      this.rawValue(node, 'selector')
    );
    this.block(node, selector);
    if (node.raws.ownSemicolon) {
      const ownSemicolon = escapeRawField(
        node,
        'ownSemicolon',
        node.raws.ownSemicolon
      );
      this.builder(restoreExpressions(node, ownSemicolon), node, 'end');
    }
  }
}

export const stringify: StringifierFn = (
  node: AnyNode,
  builder: Builder
): void => {
  const str = new LinariaStringifier(builder);
  str.stringify(node);
};
