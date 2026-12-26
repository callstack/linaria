import type { Root, Rule, Declaration } from 'postcss';

import syntax from '../src/index';
import { placeholderText } from '../src/util';

import { createTestAst, sourceWithExpression } from './__utils__';

const {
  ruleset,
  singleLineRuleset,
  selectorOrAtRule,
  selectorBeforeExpression,
  selectorAfterExpression,
  declarationProperty,
  declarationValue,
  declarationMultipleValues,
  declarationMixedValues,
  combo,
  multilineValueInParens,
  multilineValueInNestedParens,
  multilineAtRuleParams,
  multilineAtRuleParamsLeadingExpression,
  atRuleExpressionInAfterName,
  adjacentSelectorExpressions,
  adjacentValueExpressions,
  adjacentExpressionsWithDoubleDigitIndex,
  multilineSelectorWithMidlineExpression,
  multilineAtRuleParamsMidlineExpression,
} = sourceWithExpression;

describe('stringify', () => {
  describe('with expressions', () => {
    it('should stringify a ruleset expression', () => {
      const { source, ast } = createTestAst(ruleset);
      const output = ast.toString(syntax);
      expect(output).toEqual(source);
    });

    it('should stringify a single line ruleset expression', () => {
      const { source, ast } = createTestAst(singleLineRuleset);
      const output = ast.toString(syntax);
      expect(output).toEqual(source);
    });

    it('should stringify a selector or at-rule expression', () => {
      const { source, ast } = createTestAst(selectorOrAtRule);
      const output = ast.toString(syntax);
      expect(output).toEqual(source);
    });

    it('should stringify selector expression with a selector before the expression', () => {
      const { source, ast } = createTestAst(selectorBeforeExpression);
      const output = ast.toString(syntax);
      expect(output).toEqual(source);
    });

    it('should stringify selector expression with a selector after the expression', () => {
      const { source, ast } = createTestAst(selectorAfterExpression);
      const output = ast.toString(syntax);
      expect(output).toEqual(source);
    });

    // https://github.com/callstack/linaria/issues/1501. A dot written in the
    // source must not be mistaken for the synthetic dot `createPlaceholder`
    // adds when an interpolation needs to remain parseable as a selector.
    it('should preserve a leading dot before a selector expression', () => {
      const { source, ast } = createTestAst(`
        const a = 'some-class';
        css\`
          .\${a} { color: red; }
        \`;
      `);

      const output = ast.toString(syntax);
      expect(output).toEqual(source);
    });

    it('should stringify a declaration property expression', () => {
      const { source, ast } = createTestAst(declarationProperty);
      const output = ast.toString(syntax);
      expect(output).toEqual(source);
    });

    it('should stringify a declaration value with a single expression', () => {
      const { source, ast } = createTestAst(declarationValue);
      const output = ast.toString(syntax);
      expect(output).toEqual(source);
    });

    it('should stringify a declaration value with multiple expressions', () => {
      const { source, ast } = createTestAst(declarationMultipleValues);
      const output = ast.toString(syntax);
      expect(output).toEqual(source);
    });

    it('should stringify a decl value with some but not all values as expressions', () => {
      const { source, ast } = createTestAst(declarationMixedValues);
      const output = ast.toString(syntax);
      expect(output).toEqual(source);
    });

    it('should stringify a combinations of all expressions', () => {
      const { source, ast } = createTestAst(combo);
      const output = ast.toString(syntax);
      expect(output).toEqual(source);
    });

    // https://github.com/callstack/linaria/issues/1494. An expression alone on
    // its own line gets a comment placeholder, and PostCSS keeps that comment
    // only in `raws.value.raw`. Reading `value` instead used to drop it.
    it('should stringify an expression on its own line inside a parenthesised value', () => {
      const { source, ast } = createTestAst(multilineValueInParens);
      const output = ast.toString(syntax);
      expect(output).toEqual(source);
    });

    it('should stringify expressions inside nested parenthesised values', () => {
      const { source, ast } = createTestAst(multilineValueInNestedParens);
      const output = ast.toString(syntax);
      expect(output).toEqual(source);
    });

    // `super.atrule` re-reads the params through `rawValue`, so substituting
    // into `node.params` alone used to be discarded for multi-line params.
    it('should stringify an expression at the end of multi-line at-rule params', () => {
      const { source, ast } = createTestAst(multilineAtRuleParams);
      const output = ast.toString(syntax);
      expect(output).toEqual(source);
    });

    it('should stringify an expression at the start of multi-line at-rule params', () => {
      const { source, ast } = createTestAst(
        multilineAtRuleParamsLeadingExpression
      );
      const output = ast.toString(syntax);
      expect(output).toEqual(source);
    });

    // An expression on the line right after the at-rule name lands in the
    // `afterName` raw instead of the params, and `super.atrule` emits that raw
    // verbatim without going through `raw()`.
    it('should stringify an expression that lands in the at-rule afterName raw', () => {
      const { source, ast } = createTestAst(atRuleExpressionInAfterName);
      const output = ast.toString(syntax);
      expect(output).toEqual(source);
    });

    it('should stringify adjacent expressions within a selector', () => {
      const { source, ast } = createTestAst(adjacentSelectorExpressions);
      const output = ast.toString(syntax);
      expect(output).toEqual(source);
    });

    it('should stringify adjacent expressions within a declaration value', () => {
      const { source, ast } = createTestAst(adjacentValueExpressions);
      const output = ast.toString(syntax);
      expect(output).toEqual(source);
    });

    // The digits after the expression must not be read as part of the index of
    // its placeholder.
    it.each([
      ['a value', `color: \${a}80;`],
      ['a value with two expressions', `margin: \${a}0px \${b}1px;`],
      ['at-rule params', `@media (min-width: \${a}0px) { color: red; }`],
      ['a selector', `.col-\${a}5 {\n    color: red;\n  }`],
      ['a value with a `z` after it', `margin: \${a}z1 \${b}px;`],
    ])('should keep the text right after an expression in %s', (_, css) => {
      const { source, ast } = createTestAst(`css\`\n  ${css}\n\`;`);
      const output = ast.toString(syntax);
      expect(output).toEqual(source);
    });

    it('should keep the digits after an expression in a value that a rule changed', () => {
      const { source, ast } = createTestAst(
        `css\`\n  border: 1px SOLID \${a}80;\n\`;`
      );
      const border = (ast.nodes[0] as Root).nodes[0] as Declaration;
      border.value = border.value.replace('SOLID', 'solid');
      const output = ast.toString(syntax);
      expect(output).toEqual(source.replace('SOLID', 'solid'));
    });

    it('should stringify adjacent expressions when an index is two digits', () => {
      const { source, ast } = createTestAst(
        adjacentExpressionsWithDoubleDigitIndex
      );
      const output = ast.toString(syntax);
      expect(output).toEqual(source);
    });

    it('should stringify a multiline selector with an expression mid-selector', () => {
      const { source, ast } = createTestAst(
        multilineSelectorWithMidlineExpression
      );
      const output = ast.toString(syntax);
      expect(output).toEqual(source);
    });

    it('should stringify an expression in the middle of multi-line at-rule params', () => {
      const { source, ast } = createTestAst(
        multilineAtRuleParamsMidlineExpression
      );
      const output = ast.toString(syntax);
      expect(output).toEqual(source);
    });
  });

  // A newline inside `afterName` needs its base indentation restored just like
  // `before`, `between`, and the params do, expressions or not.
  it('should keep the indentation of a wrapped at-rule prelude', () => {
    const { source, ast } = createTestAst(`
      css\`
        @media
          screen and (min-width: 100px) {
          .foo { color: hotpink; }
        }
      \`;
    `);

    const output = ast.toString(syntax);
    expect(output).toEqual(source);
  });

  it('should stringify basic CSS', () => {
    const { source, ast } = createTestAst(`
      css\`
        .foo { color: hotpink; }
      \`;
    `);

    const output = ast.toString(syntax);
    expect(output).toEqual(source);
  });

  it('should stringify single-line expressions', () => {
    const { source, ast } = createTestAst(`
      css\`
        .foo { $\{expr}: hotpink; }
      \`;
    `);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  it('should stringify multiple expressions', () => {
    const { source, ast } = createTestAst(`
      css\`
        .foo { $\{expr}: hotpink; }
        .bar { $\{expr2}: lime; }
      \`;
    `);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  it('should stringify multiple same-named expressions', () => {
    const { source, ast } = createTestAst(`
      css\`
        .foo { $\{expr}: hotpink; }
        .bar { $\{expr}: lime; }
      \`;
    `);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  it('should stringify multiple stylesheets', () => {
    const { source, ast } = createTestAst(`
      css\`
        .foo { color: hotpink; }
      \`;

      const somethingInTheMiddle = 808;

      css\`.foo { color: lime; }\`;
    `);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  it('should handle deleted (by another plugin) expression state', () => {
    const { ast } = createTestAst(`
      css\`
        .foo { $\{expr}: hotpink; }
      \`;
    `);

    const root = ast.nodes[0]!;
    root.raws.linariaTemplateExpressions = undefined;
    const output = ast.toString(syntax);

    expect(output).toEqual(
      `
      css\`
        .foo { --${placeholderText}0: hotpink; }
      \`;
    `
    );
  });

  it('should ignore non-placeholder comments', () => {
    const { source, ast } = createTestAst(`
      css\`
        /* random comment about this line */
        .foo {
          color: hotpink; 
        }
      \`;
    `);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  // The placeholder of an expression on its own line is a comment, which must
  // not be nested inside a comment of the source.
  it.each([
    ['alone', `/* \${a}; */`],
    ['with text around it', `/* don't use \${a}1 here */`],
    ['next to another one', `/* \${a} \${b} */\n  \${c}`],
    ['in a multi-line comment', `/*\n  \${a}\n  color: blue;\n  */`],
  ])('should keep an expression in a comment %s', (_, css) => {
    const { source, ast } = createTestAst(
      `css\`\n  ${css}\n  color: red;\n\`;`
    );
    const root = ast.nodes[0] as Root;
    expect(root.nodes[0]?.type).toEqual('comment');
    expect((root.last as Declaration).prop).toEqual('color');
    expect(ast.toString(syntax)).toEqual(source);
  });

  it.each([
    ['a closed comment', `/* a */`],
    ['a string', `content: "/*";`],
    ['a url', `background: url(a/*.png);`],
  ])('should keep an expression on its own line after %s', (_, css) => {
    const { source, ast } = createTestAst(
      `css\`\n  ${css}\n  \${a}\n  color: red;\n\`;`
    );
    const root = ast.nodes[0] as Root;
    expect(root.nodes[1]?.type).toEqual('comment');
    expect(ast.toString(syntax)).toEqual(source);
  });

  // https://github.com/callstack/linaria/issues/1502. The whitespace before a
  // trailing comment is not line indentation and must not grow on each pass.
  it('should keep whitespace before a trailing comment unchanged', () => {
    const source = `
export const style = {
  a: css\`
    color: red; /* c */
  \`,
};
`;

    let current = source;
    for (let pass = 0; pass < 3; pass += 1) {
      const { ast } = createTestAst(current);
      current = ast.toString(syntax);
      expect(current).toEqual(source);
    }
  });

  it('should keep indentation inside a multi-line comment unchanged', () => {
    const source = `
export const style = {
  a: css\`
    /* first line
       second line */
    color: red;
  \`,
};
`;

    let current = source;
    for (let pass = 0; pass < 3; pass += 1) {
      const { ast } = createTestAst(current);
      current = ast.toString(syntax);
      expect(current).toEqual(source);
    }
  });

  // Not the same as the placeholder cases above: these have no interpolations.
  it('should keep a comment inside a multi-line selector', () => {
    const { source, ast } = createTestAst(`
      css\`
        .foo,
          /* about .bar */ .bar {
          color: hotpink;
        }
      \`;
    `);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  it('should keep a comment inside multi-line at-rule params', () => {
    const { source, ast } = createTestAst(`
      css\`
        @media screen
          and /* only wide ones */ (min-width: 100px) {
          .foo { color: hotpink; }
        }
      \`;
    `);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  it('should handle base indentations', () => {
    const { source, ast } = createTestAst(`
      css\`
        .foo {
          color: hotpink;
        }

        .bar {
          border: 808em solid cyan;
        }
      \`;
    `);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  it('should keep tab base indentations', () => {
    const { source, ast } = createTestAst(`
\tcss\`
\t\t.foo {
\t\t\tcolor: hotpink;
\t\t}
\t\`;
`);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  it('should keep the indentation of the closing line when the CSS is indented with tabs', () => {
    const { source, ast } = createTestAst(`
  css\`
\t\t\tcolor: red;
  \`;
`);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  it('should keep a tab before the closing backtick of space-indented CSS', () => {
    const { source, ast } = createTestAst(`
\tcss\`
    color: red;
\t\`;
`);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  it('should not indent an empty line before the closing backtick', () => {
    const { source, ast } = createTestAst(`
\tcss\`
\t\t.foo {
\t\t\tcolor: red;
\t\t}

\t\`;
`);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  it('should keep the indentation of the closing line of an empty template', () => {
    const { source, ast } = createTestAst(`
\tcss\`

\t\`;
`);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  it('should keep the indentation of a closing backtick on the line after the opening one', () => {
    const { source, ast } = createTestAst(`
\tcss\`
\t\`;
`);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  it('should keep mixed indentation in a multi-line value', () => {
    const { source, ast } = createTestAst(`
\tcss\`
\t\tmargin:
\t\t\t1px
 \t\t2px
\t\t\t3px;
\t\`;
`);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  it('should keep mixed indentation in multi-line at-rule params', () => {
    const { source, ast } = createTestAst(`
\tcss\`
\t\t@media
\t\t\tscreen and
 \t\t(min-width: 100px) {
\t\t\t.foo { color: red; }
\t\t}
\t\`;
`);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  it('should keep mixed indentation before the brace of a multi-line selector', () => {
    const { source, ast } = createTestAst(`
\tcss\`
\t\t.foo,
 \t\t.bar
\t\t{
\t\t\tcolor: red;
\t\t}
\t\`;
`);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  it('should keep mixed indentation before the brace of multi-line at-rule params', () => {
    const { source, ast } = createTestAst(`
\tcss\`
\t\t@media screen,
 \t\tprint
\t\t{
\t\t\t.foo { color: red; }
\t\t}
\t\`;
`);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  it('should keep a tab after the opening backtick', () => {
    const { source, ast } = createTestAst(`
\tcss\`\t
\t\tcolor: red;
\t\`;
`);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  it.each(Object.entries(sourceWithExpression))(
    'should keep CRLF line endings (%s)',
    (_name, lfSource) => {
      const { source, ast } = createTestAst(lfSource.replace(/\n/g, '\r\n'));
      const output = ast.toString(syntax);

      expect(output).toEqual(source);
    }
  );

  it('should deal with multi-line rules', () => {
    const { source, ast } = createTestAst(`
      css\`
        .foo,
          .bar {
            color: hotpink;
        }

        .x,
        .x > .y {
  font-size: 32em;
        }
      \`;
    `);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  it('should deal with multi-line declarations', () => {
    const { source, ast } = createTestAst(`
      css\`
        .foo {
          margin:
            1px
            2px
            3px
            4px;
        }

        .bar {
          margin: 1px
            2px
            3px;
        }
      \`;
    `);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  it('should deal with unusual between values', () => {
    const { source, ast } = createTestAst(`
      css\`
        .foo {
          margin
            :
              10px;
        }
      \`;
    `);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  it('should deal with unusual before values', () => {
    const { source, ast } = createTestAst(`
      css\`
        .foo {
          margin: 10px;

          ;

          margin: 20px;
        }
      \`;
    `);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  it('should deal with unusual after values', () => {
    const { source, ast } = createTestAst(`
      css\`
        .foo {
          margin:
            1px
            2px;

          ;

        }
      \`;
    `);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  it('should stringify non-css JS', () => {
    const { source, ast } = createTestAst(`
      const a = 5;
      const b = 303;
    `);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  it('should stringify empty CSS', () => {
    const { source, ast } = createTestAst(`
      css\`\`;
    `);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  it('should stringify single-line CSS', () => {
    const { source, ast } = createTestAst(`
      css\`.foo { color: hotpink; }\`;
    `);

    const output = ast.toString(syntax);

    expect(output).toEqual(source);
  });

  it('should escape backticks', () => {
    const { ast } = createTestAst(`
      css\`.foo { color: hotpink; }\`;
    `);

    const root = ast.nodes[0] as Root;
    const rule = root.nodes[0] as Rule;
    const colour = rule.nodes[0] as Declaration;

    colour.raws.between = ': /*comment with `backticks`*/';

    const output = ast.toString(syntax);
    expect(output).toEqual(
      `
      css\`.foo { color: /*comment with \\\`backticks\\\`*/hotpink; }\`;
    `
    );
  });

  it('should not escape unrelated backticks', () => {
    const { ast } = createTestAst(`
      html\`<div></div>\`;
    `);
    const output = ast.toString(syntax);

    expect(output).toEqual(
      `
      html\`<div></div>\`;
    `
    );
  });

  // https://github.com/callstack/linaria/issues/1497. Backslashes inside a
  // template used to be doubled on every pass, so the file grew a new layer of
  // escaping each time `--fix` ran over it.
  it('should keep backslashes inside a template unchanged, however often it runs', () => {
    const source = `
      css\`
        .foo {
          &:before {
            content: '\\u2022';
            color: red;
          }
        }
      \`;
    `;

    let current = source;
    for (let pass = 0; pass < 3; pass += 1) {
      const { ast } = createTestAst(current);
      current = ast.toString(syntax);
      expect(current).toEqual(source);
    }
  });

  it('should leave JavaScript expressions unchanged', () => {
    const source = `
      css\`
        &:checked ~ \${\`.\${bodyStyle}\`}::before {
          content: \${'\\u2022'};
        }
      \`;
    `;

    let current = source;
    for (let pass = 0; pass < 3; pass += 1) {
      const { ast } = createTestAst(current);
      current = ast.toString(syntax);
      expect(current).toEqual(source);
    }
  });

  // https://github.com/callstack/linaria/issues/1508. A fixer can change one
  // part of a field while retaining a source-derived escape elsewhere in it.
  it('should preserve source backslashes in a declaration changed by a fixer', () => {
    const { ast } = createTestAst(`
      css\`
        .foo {
          content: '\\u2022';
        }
      \`;
    `);
    const root = ast.nodes[0] as Root;
    const rule = root.nodes[0] as Rule;
    const content = rule.nodes[0] as Declaration;

    content.value = content.value.replace(/'/g, '"');

    expect(ast.toString(syntax)).toEqual(
      `
      css\`
        .foo {
          content: "\\u2022";
        }
      \`;
    `
    );
  });

  it('should distinguish retained and introduced backslashes in a changed selector', () => {
    const { ast } = createTestAst(`
      css\`.foo\\:bar { color: hotpink; }\`;
    `);
    const root = ast.nodes[0] as Root;
    const rule = root.nodes[0] as Rule;

    rule.selector = `.new\\#qux${rule.selector.replace('.foo', '.baz')}`;

    expect(ast.toString(syntax)).toEqual(
      `
      css\`.new\\\\#qux.baz\\:bar { color: hotpink; }\`;
    `
    );
  });

  it('should escape duplicate backslashes conservatively when their origin is ambiguous', () => {
    const { ast } = createTestAst(`
      css\`.foo\\:bar { color: hotpink; }\`;
    `);
    const root = ast.nodes[0] as Root;
    const rule = root.nodes[0] as Rule;

    rule.selector = `.new\\:qux${rule.selector.replace('.foo', '.baz')}`;

    expect(ast.toString(syntax)).toEqual(
      `
      css\`.new\\\\:qux.baz\\\\:bar { color: hotpink; }\`;
    `
    );
  });

  it('should escape a backtick a rule introduces exactly once', () => {
    const { ast } = createTestAst(`
      css\`.foo { color: hotpink; }\`;
    `);

    const root = ast.nodes[0] as Root;
    const rule = root.nodes[0] as Rule;
    const colour = rule.nodes[0] as Declaration;
    colour.raws.between = ': /*`*/';

    const escaped = ast.toString(syntax);
    expect(escaped).toEqual(
      `
      css\`.foo { color: /*\\\`*/hotpink; }\`;
    `
    );

    // Reading that output back and writing it out again must not add another
    // layer of escaping to the backtick the first pass already escaped.
    const { ast: reparsed } = createTestAst(escaped);
    expect(reparsed.toString(syntax)).toEqual(escaped);
  });

  it('should not escape unrelated backslashes', () => {
    const { ast } = createTestAst(`
      const foo = 'abc\\def';
    `);
    const output = ast.toString(syntax);

    expect(output).toEqual(
      `
      const foo = 'abc\\def';
    `
    );
  });

  it('should escape backslashes', () => {
    const { ast } = createTestAst(`
      css\`.foo { color: hotpink; }\`;
    `);

    const root = ast.nodes[0] as Root;
    const rule = root.nodes[0] as Rule;

    rule.selector = '.foo\\:bar';

    const output = ast.toString(syntax);
    expect(output).toEqual(
      `
      css\`.foo\\\\:bar { color: hotpink; }\`;
    `
    );
  });

  it('should stringify styled API', () => {
    const { source, ast } = createTestAst(`
      styled.h1\`
        .foo { width: \${p => p.size}px; }
      \`
    `);
    const output = ast.toString(syntax);
    expect(output).toEqual(source);
  });

  it('should not duplicate templates nested inside an expression', () => {
    const { source, ast } = createTestAst(`
      const Title = styled.div\`
        color: red;
        \${(props) =>
          props.big &&
          css\`
            font-size: 2em;
          \`}
      \`;
    `);
    const output = ast.toString(syntax);
    expect(output).toEqual(source);
  });
});
