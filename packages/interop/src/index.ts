import type core from '@babel/core';
import type { NodePath } from '@babel/traverse';
import type {
  Identifier,
  MemberExpression,
  TaggedTemplateExpression,
} from '@babel/types';

export declare type Core = typeof core;

export default (
  { types: t }: Core,
  config: { library?: string | RegExp } = {}
) => {
  const library = config.library || 'styled-components';
  const isLibrary: (s: string) => boolean =
    library instanceof RegExp ? (s) => library.test(s) : (s) => s === library;

  const fixer = (path: NodePath<MemberExpression> | NodePath<Identifier>) => {
    if (!t.isTemplateLiteral(path.parent) || path.listKey !== 'expressions') {
      return;
    }

    const original = path.node;
    path.replaceWithSourceString(
      "(i => i && i.__wyw_meta ? '.' + i.__wyw_meta.className : i)('placeholder')"
    );

    const args = path.get('arguments');
    if (Array.isArray(args)) {
      args[0]?.replaceWith(original);
    }
  };

  const visitors = {
    MemberExpression: fixer,
    Identifier: fixer,
  };

  return {
    visitor: {
      TaggedTemplateExpression(path: NodePath<TaggedTemplateExpression>) {
        let identifier: NodePath = path.get('tag');
        // find `styled` in chains like styled(Cmp).withConfig().attrs()
        while (
          identifier.isMemberExpression() ||
          identifier.isCallExpression()
        ) {
          identifier = identifier.isMemberExpression()
            ? identifier.get('object')
            : identifier.get('callee');
        }

        if (!identifier.isIdentifier()) {
          return;
        }

        const { scope } = identifier;
        const binding = scope.getBinding(identifier.node.name);
        const parent = binding?.path.parentPath ?? null;
        if (!parent?.isImportDeclaration()) {
          return;
        }

        const importSource = parent.node.source.value;
        if (isLibrary(importSource)) {
          path.get('quasi').traverse(visitors);
        }
      },
    },
  };
};
