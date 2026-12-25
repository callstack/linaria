import { slugify } from '@wyw-in-js/shared';
import { all as knownProperties } from 'known-css-properties';
import type { Document, AtRule, Container, Rule } from 'postcss';
import postcss from 'postcss';
import { compile, serialize, stringify } from 'stylis';

import { getPropertyPriority } from './propertyPriority';

const knownPropertiesMap = knownProperties.reduce(
  (acc: { [property: string]: number }, property, i) => {
    acc[property] = i;
    return acc;
  },
  {}
);

function hashProperty(property: string) {
  const index = knownPropertiesMap[property];
  // If it's a known property, let's use the index to cut down the length of the hash.
  // otherwise, slugify
  if (index !== undefined) {
    return index.toString(36); // base 36 so that we get a-z,0-9
  }
  return slugify(property);
}

// At-rules that hold keyframes or descriptors instead of styles for an element.
// They only work as a whole, so they can't be split into atoms.
const wholeAtRules =
  /^(?:(?:-\w+-)?keyframes|counter-style|font-face|font-feature-values|font-palette-values|function|page|position-try|property|view-transition)$/i;

// Keeps the at-rules around a whole at-rule (`@media`, `@supports`, etc.) and
// drops the selectors, which don't apply to it.
const withParentAtRules = (atRule: AtRule): AtRule => {
  let result = atRule.clone();
  let parent = atRule.parent as Document | Container | undefined;
  while (parent) {
    if (parent.type === 'atrule') {
      const wrapper = (parent as AtRule).clone();
      wrapper.removeAll();
      wrapper.append(result);
      result = wrapper;
    }
    parent = parent.parent;
  }

  return result;
};

const parseCss = (cssText: string) => {
  try {
    return postcss.parse(cssText);
  } catch (e) {
    if (e instanceof Error) {
      throw new Error(`Error parsing CSS: ${e.message}\nCSS:\n${cssText}`);
    }

    throw new Error(`Unknown error parsing CSS.\nCSS:\n${cssText}`);
  }
};

export default function atomize(cssText: string, hasPriority = false) {
  const atomicRules: {
    className?: string;
    cssText: string;
    property: string;
  }[] = [];

  const stylesheet = parseCss(cssText);

  // We want to extract all keyframes, font faces, etc. and leave them as-is.
  // Keyframes aren't scoped locally yet
  stylesheet.walkAtRules(wholeAtRules, (atRule) => {
    atomicRules.push({
      property: atRule.name,
      cssText: withParentAtRules(atRule).toString(),
    });
    atRule.remove();
  });

  stylesheet.walkDecls((decl) => {
    let thisParent: Document | Container | undefined = decl.parent;
    const parents: (Document | Container)[] = [];
    const atomicProperty = [decl.prop];
    let hasAtRule = false;

    // Traverse the declarations parents, and collect them all.
    while (thisParent && thisParent !== stylesheet) {
      parents.unshift(thisParent);
      if (thisParent.type === 'atrule') {
        hasAtRule = true;
        // @media queries, @supports etc.
        atomicProperty.push(
          (thisParent as AtRule).name,
          (thisParent as AtRule).params
        );
      } else if (thisParent.type === 'rule') {
        // pseudo classes etc.
        atomicProperty.push((thisParent as Rule).selector);
      }

      thisParent = thisParent.parent;
    }

    // Create a new stylesheet that contains *just* the extracted atomic rule and wrapping selectors, eg.
    // `@media (max-width: 400px) { background: red; }`, or
    // `&:hover { background: red; }`, or
    // `background: red;`
    // We do this so we can run it through stylis, to produce a full atom, eg.
    // `@media (max-width: 400px) { .atm_foo { background: red; } }`
    const root = postcss.root();
    let container: Document | Container = root;
    parents.forEach((parent) => {
      const newNode = parent.clone();
      newNode.removeAll();
      container.append(newNode);
      container = newNode;
    });
    container.append(decl.clone());

    const css = root.toString();
    const propertySlug = hashProperty([...atomicProperty].join(';'));
    // The `!important` flag lives in `decl.important`, not `decl.value`, but
    // it is preserved in the emitted cssText — so it must participate in the
    // value hash. Otherwise `color: red` and `color: red !important` in
    // different files mint the same class name with divergent rule bodies,
    // and the importance leaks between unrelated users of the atom. It must
    // NOT go into the property slug: `cx` deduplicates atoms by property
    // slug, and both declarations still target the same property.
    const valueSlug = slugify(
      decl.important ? `${decl.value} !important` : decl.value
    );
    const className = `atm_${propertySlug}_${valueSlug}`;

    const propertyPriority =
      getPropertyPriority(decl.prop) +
      (hasAtRule ? 1 : 0) +
      (hasPriority ? 1 : 0);
    const selector = `.${className}`.repeat(propertyPriority);
    const processedCss = serialize(compile(`${selector} {${css}}`), stringify);

    atomicRules.push({
      property: atomicProperty.join(' '),
      className,
      cssText: processedCss,
    });
  });

  return atomicRules;
}
