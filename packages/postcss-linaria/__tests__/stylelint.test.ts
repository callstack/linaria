import { resolve } from 'path';

import type { Document, Root } from 'postcss';
import stylelint, { type Config } from 'stylelint';

// importing from the package would create circular dependency
// so just import the config directly here
// eslint-disable-next-line import/no-relative-packages
import config from '../../stylelint-config-standard-linaria/src';
import postcssLinaria, { parse } from '../src';

// note: need to run pnpm install to pick up updates from any parse/stringify changes
describe('stylelint', () => {
  const configBasedir = resolve(
    __dirname,
    '../../stylelint-config-standard-linaria'
  );

  it('should not error with valid syntax', async () => {
    const source = `
      css\`
        \${expr0}
        .foo {
          \${expr1}: \${expr2};
        }

        \${expr3} {
          .bar {
            color: black;
          }
        }
        \${expr4}
      \`;
    `;
    const result = await stylelint.lint({
      code: source,
      config: config as Config,
      configBasedir,
    });

    expect(result.errored).toEqual(false);
  });

  it('should be fixable by stylelint', async () => {
    const source = `
      css\`
        .foo { \${expr1}: \${expr2};; }
      \`;`;
    const result = await stylelint.lint({
      code: source,
      config: {
        ...config,
        rules: {
          ...config.rules,
          'no-extra-semicolons': true,
        },
      } as Config,
      fix: true,
      configBasedir,
    });
    expect(result.errored).toEqual(false);
    expect(result.output).toMatchInlineSnapshot(`
      "
            css\`
              .foo { \${expr1}: \${expr2}; }
            \`;"
    `);
  });

  it('should be fixable by stylelint with styled api', async () => {
    const source = `
      styled.h1\`
        .foo { width: \${p => p.size}px;; }
      \`;`;
    const result = await stylelint.lint({
      code: source,
      config: {
        ...config,
        rules: {
          ...config.rules,
          'no-extra-semicolons': true,
        },
      } as Config,
      fix: true,
      configBasedir,
    });
    expect(result.errored).toEqual(false);
    expect(result.output).toMatchInlineSnapshot(`
      "
            styled.h1\`
              .foo { width: \${p => p.size}px; }
            \`;"
    `);
  });

  it('should be fixable by stylelint with multi-line expressions', async () => {
    const source = `
      css\`
        $\{expr1}
        .foo { \${expr2}: black;; }
      \`;`;
    const result = await stylelint.lint({
      code: source,
      config: {
        ...config,
        rules: {
          ...config.rules,
          'no-extra-semicolons': true,
        },
      } as Config,
      fix: true,
      configBasedir,
    });
    expect(result.output).toMatchInlineSnapshot(`
      "
            css\`
              $\{expr1}
              .foo { \${expr2}: black; }
            \`;"
    `);
  });

  it('should keep CRLF line endings when fixing', async () => {
    const source = `
      css\`
        \${expr1} {
          COLOR: \${expr2};
        }
      \`;
    `.replace(/\n/g, '\r\n');
    const result = await stylelint.lint({
      code: source,
      config: {
        customSyntax: postcssLinaria,
        rules: { 'property-case': 'lower' },
      } as Config,
      fix: true,
      configBasedir,
    });
    expect(result.output).toEqual(source.replace('COLOR', 'color'));
  });

  it('should be fixable by stylelint with an expression in a comment', async () => {
    const source = `
      css\`
        /*\${expr1};*/
        COLOR: \${expr2};
      \`;
    `;
    const result = await stylelint.lint({
      code: source,
      config: {
        customSyntax: postcssLinaria,
        rules: {
          'comment-whitespace-inside': 'always',
          'property-case': 'lower',
        },
      } as Config,
      fix: true,
      configBasedir,
    });
    expect(result.output).toEqual(
      source
        .replace('/*${expr1};*/', '/* ${expr1}; */')
        .replace('COLOR', 'color')
    );
  });

  it.each([
    [
      'single-line comment',
      'const t = css`\n  /* ${truncate}; */\n  COLOR: red;\n`;',
      3,
    ],
    [
      'multi-line comment with expression on its own line',
      'css`\n  /*\n  ${aa.bb}\n  color: blue;\n  */\n  COLOR: red;\n`;',
      6,
    ],
  ])(
    'should report accurate warning line and node offset after an expression in a %s',
    async (_, source, expectedLine) => {
      const result = await stylelint.lint({
        code: source,
        config: {
          customSyntax: postcssLinaria,
          rules: { 'property-case': 'lower' },
        } as Config,
        configBasedir,
      });

      expect(result.results[0]?.warnings).toEqual([
        expect.objectContaining({
          rule: 'property-case',
          line: expectedLine,
          column: 3,
        }),
      ]);

      const doc = parse(source) as Document;
      const root = doc.nodes[0] as Root;
      expect(root.last?.source?.start?.offset).toBe(source.indexOf('COLOR'));
    }
  );

  it('should lint top-level declarations as template literal CSS', async () => {
    const source = `
import { css } from '@linaria/core';

const responsiveWidth = css\`
test: 1px;
\`;
`;
    const result = await stylelint.lint({
      code: source,
      config: {
        ...config,
        customSyntax: postcssLinaria,
        rules: {
          ...config.rules,
          'property-no-unknown': true,
        },
      } as Config,
      configBasedir,
    });

    expect(result.errored).toEqual(true);
    expect(result.results[0]?.warnings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          rule: 'property-no-unknown',
        }),
      ])
    );
  });

  it('should be compatible with indentation rule', async () => {
    const source = `
      css\`
          .foo {
              width: 100px;
          }
      \`;
    `;
    const result = await stylelint.lint({
      code: source,
      config: {
        ...config,
        rules: {
          ...config.rules,
          indentation: 4,
        },
      } as Config,
      configBasedir,
    });

    expect(result.errored).toEqual(false);
  });
});
