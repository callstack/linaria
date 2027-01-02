import type { AtRule, ChildNode } from 'postcss';
import postcss from 'postcss';

type CollectResult = {
  critical: string;
  other: string;
};

interface ClassnameModifiers {
  blockedClasses?: string[];
  ignoredClasses?: string[];
}

/**
 * Used to escape `RegExp`
 * [syntax characters](https://262.ecma-international.org/7.0/#sec-regular-expressions-patterns).
 */
function escapeRegex(string: string) {
  return string.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&');
}

// Keyframes can have a vendor prefix: by default the CSS built by Linaria has `@-webkit-keyframes` next to `@keyframes`
const KEYFRAMES_NAME = /^(?:-\w+-)?keyframes$/;

const extractClassesFromHtml = (
  html: string,
  ignoredClasses: string[]
): RegExp => {
  const htmlClasses = new Set<string>();
  // Unquoted values stop at a backslash: in HTML serialized into a JS string, `class=\"a\"` is not a class `\`
  const regex = /\s+class=(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`\\]+))/g;
  let match = regex.exec(html);
  const ignoredClassesDeduped = new Set(ignoredClasses);

  while (match !== null) {
    const classAttribute = match[1] ?? match[2] ?? match[3];
    // HTML separates classes with ASCII whitespace only: `\s` would also split on U+00A0 and other Unicode spaces
    classAttribute.split(/[\t\n\f\r ]+/).forEach((className) => {
      // eslint-disable-next-line no-param-reassign
      className = escapeRegex(className);
      if (className !== '' && !ignoredClassesDeduped.has(className)) {
        htmlClasses.add(className);
      }
    });
    match = regex.exec(html);
  }

  // An empty pattern matches every selector, so with no classes in the HTML nothing may match
  if (htmlClasses.size === 0) return /(?!)/;

  // No `g` flag: `test` must not carry `lastIndex` over from one selector to the next
  return new RegExp(Array.from(htmlClasses).join('|'), 'm');
};

/**
 * This utility extracts critical CSS from given HTML and CSS file to be used in SSR environments
 * @param {string} html the HTML from which classes will be parsed
 * @param {string} css the CSS file from which selectors will be parsed and determined as critical or other
 * @param {string[]} ignoredClasses classes that, when present in the HTML, will not be included in the regular expression used to match selectors
 * @param {string[]} blockedClasses classes that, when contained in a selector, will cause the selector to be marked as not critical
 * @returns {CollectResult} object containing the critical and other CSS styles
 */
export default function collect(
  html: string,
  css: string,
  classnameModifiers?: ClassnameModifiers
): CollectResult {
  const animations = new Set();
  const other = postcss.root();
  const critical = postcss.root();
  const stylesheet = postcss.parse(css);
  const ignoredClasses = classnameModifiers?.ignoredClasses ?? [];
  const blockedClasses = classnameModifiers?.blockedClasses ?? [];

  const htmlClassesRegExp = extractClassesFromHtml(html, ignoredClasses);
  const blockedClassesSanitized = blockedClasses.map(escapeRegex);
  // No `g` flag: `test` must not carry `lastIndex` over from one selector to the next
  const blockedClassesRegExp = new RegExp(
    blockedClassesSanitized.join('|'),
    'm'
  );

  const isCritical = (rule: ChildNode) => {
    // Only check class names selectors
    if ('selector' in rule && rule.selector.startsWith('.')) {
      const isExcluded =
        blockedClasses.length > 0 && blockedClassesRegExp.test(rule.selector);
      if (isExcluded) return false;

      return htmlClassesRegExp.test(rule.selector);
    }

    return true;
  };

  // Nodes are collected first and moved to `critical` and `other` at the end. Moving a node with `append` removes
  // it from its parent with `splice`, so moving top-level rules one by one made `collect` quadratic in their number.
  const criticalNodes: ChildNode[] = [];
  const otherNodes: ChildNode[] = [];
  const handledTopLevelAtRules = new Set<AtRule>();

  // Whether an at-rule holds, at any depth, a rule that is not a keyframe selector
  const hasRules = (atRule: AtRule): boolean =>
    atRule.nodes?.some((child) =>
      child.type === 'rule'
        ? !KEYFRAMES_NAME.test(atRule.name)
        : child.type === 'atrule' && hasRules(child)
    ) ?? false;

  // Removes from a clone of an at-rule the nodes that do not belong to one output. Nested at-rules with rules are
  // split the same way, so a moved rule keeps every at-rule that encloses it; one emptied by the split is removed.
  const keepOnly = (atRule: AtRule, keepCritical: boolean) => {
    atRule.each((child: ChildNode) => {
      if (
        child.type === 'atrule' &&
        !KEYFRAMES_NAME.test(child.name) &&
        hasRules(child)
      ) {
        keepOnly(child, keepCritical);
        if (!child.nodes?.length) {
          child.remove();
        }
      } else if (isCritical(child) !== keepCritical) {
        child.remove();
      }
    });
  };

  const handleAtRule = (rule: AtRule) => {
    if (KEYFRAMES_NAME.test(rule.name)) {
      return;
    }

    const criticalRule = rule.clone();
    const otherRule = rule.clone();

    keepOnly(criticalRule, true);
    keepOnly(otherRule, false);

    if (rule.parent?.type === 'root') {
      // Detached together with the rest of the stylesheet below
      handledTopLevelAtRules.add(rule);
    } else {
      rule.remove();
    }

    if (criticalRule.nodes?.length) {
      criticalNodes.push(criticalRule);
    }
    if (otherRule.nodes?.length) {
      otherNodes.push(otherRule);
    }
  };

  stylesheet.walkAtRules('font-face', (rule) => {
    /**
     * @font-face rules may be defined also in CSS conditional groups (eg. @media)
     * we want only handle those from top-level, rest will be handled in stylesheet.walkRules
     */
    if (rule.parent?.type === 'root') {
      criticalNodes.push(rule);
    }
  });

  const walkedAtRules = new Set();

  stylesheet.walkRules((rule) => {
    if (
      rule.parent &&
      'name' in rule.parent &&
      KEYFRAMES_NAME.test((rule.parent as { name: string }).name)
    ) {
      return;
    }

    // The outermost at-rule above the rule, also through enclosing rules, is split as a whole: splitting a nested
    // one moved it out of the at-rules around it
    let outermost: AtRule | undefined;
    for (
      let node = rule.parent;
      node && node.type !== 'root';
      node = node.parent
    ) {
      if (node.type === 'atrule') {
        outermost = node as AtRule;
      }
    }
    if (outermost) {
      if (!walkedAtRules.has(outermost)) {
        handleAtRule(outermost);
        walkedAtRules.add(outermost);
      }
      return;
    }

    if (isCritical(rule)) {
      criticalNodes.push(rule);
    } else {
      otherNodes.push(rule);
    }
  });

  // Names can appear anywhere in each shorthand, including after timing functions.
  criticalNodes.forEach((node) => {
    if (node.type !== 'rule' && node.type !== 'atrule') {
      return;
    }
    node.walkDecls(/animation/, (decl) => {
      postcss.list.comma(decl.value).forEach((animation) => {
        postcss.list.space(animation).forEach((token) => {
          animations.add(token);
        });
      });
    });
  });

  // Removes from an at-rule without other rules the keyframes that do not belong to one output, with the nested
  // at-rules this leaves empty. Returns whether any keyframes are left.
  const keepKeyframes = (atRule: AtRule, keepCritical: boolean): boolean => {
    let hasKeyframes = false;
    atRule.each((child: ChildNode) => {
      if (child.type !== 'atrule') {
        return;
      }
      if (KEYFRAMES_NAME.test(child.name)) {
        if (animations.has(child.params) === keepCritical) {
          hasKeyframes = true;
        } else {
          child.remove();
        }
      } else if (child.nodes?.length) {
        hasKeyframes = keepKeyframes(child, keepCritical) || hasKeyframes;
        if (!child.nodes.length) {
          child.remove();
        }
      }
    });
    return hasKeyframes;
  };

  // Keyframes are looked up only where they used to stay in the stylesheet: in top-level at-rules that were not
  // handled. Top-level rules and handled at-rules leave the stylesheet with their contents.
  const keyframes: AtRule[] = [];
  const otherCount = otherNodes.length;
  stylesheet.each((node) => {
    if (node.type !== 'atrule' || handledTopLevelAtRules.has(node)) {
      return;
    }
    if (KEYFRAMES_NAME.test(node.name)) {
      if (animations.has(node.params)) {
        keyframes.push(node);
      } else {
        // Used only by other rules, or by none: other is served as a stylesheet of its own
        otherNodes.push(node);
      }
    } else if (node.name !== 'font-face') {
      // Keyframes stay in the at-rules that enclose them, so an at-rule with both kinds of them is split
      const criticalRule = node.clone();
      const hasCriticalKeyframes = keepKeyframes(criticalRule, true);
      const hasOtherKeyframes = keepKeyframes(node, false);
      if (hasCriticalKeyframes) {
        keyframes.push(criticalRule);
      }
      // At-rules without rules of their own (@import, @property, @counter-style...) are not visited by walkRules.
      // At-rules whose nested at-rules were all moved out are left with comments at most: there is nothing to keep.
      const isEmptied = node.nodes?.every((child) => child.type === 'comment');
      if (hasOtherKeyframes || (!hasCriticalKeyframes && !isEmptied)) {
        otherNodes.push(node);
      }
    }
  });
  if (otherNodes.length > otherCount) {
    // Rules were collected first; put the at-rules back in their place in the stylesheet
    otherNodes.sort(
      (a, b) => (a.source?.start?.offset ?? 0) - (b.source?.start?.offset ?? 0)
    );
  }

  // Detach all top-level nodes at once, so `append` does not remove them from the stylesheet one by one
  stylesheet.removeAll();
  // One call per root, while it is empty: postcss 8.4 gives a node appended to a root of two or more nodes the
  // whitespace of the last one, so appending one by one lost the source whitespace from the third rule on
  critical.append(criticalNodes);
  other.append(otherNodes);

  keyframes.forEach((rule) => {
    // After two or more critical nodes, keyframes take the whitespace of the last one; after a single node they keep
    // their own. Set here, because postcss 8.4 copies it on `append` and postcss 8.5.19+ keeps that of a detached node
    const { first, last } = critical;
    if (last && last !== first) {
      // eslint-disable-next-line no-param-reassign
      rule.raws.before = last.raws.before;
    }
    critical.append(rule);
  });

  // The first node still has the whitespace that preceded it in the stylesheet
  if (critical.first) {
    critical.first.raws.before = '';
  }
  if (other.first) {
    other.first.raws.before = '';
  }
  // A statement at-rule (@import, @layer a, b...) can be the last node: keep its semicolon
  critical.raws.semicolon = true;
  other.raws.semicolon = true;

  return {
    critical: critical.toString(),
    other: other.toString(),
  };
}
