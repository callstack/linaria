import { resolve } from 'path';

import stylelint, { type Config } from 'stylelint';

// importing from the package would create circular dependency
// so just import the config directly here
// eslint-disable-next-line import/no-relative-packages
import config from '../../stylelint-config-standard-linaria/src';
import postcssLinaria from '../src';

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

  it('should fix a single-line rule with a selector expression', async () => {
    const source = `
      const expr1 = '.foo';
      const expr2 = 'black';
      css\`
        \${expr1} { COLOR: \${expr2}; }
      \`;
    `;
    const result = await stylelint.lint({
      code: source,
      config: {
        customSyntax: postcssLinaria,
        rules: {
          'property-case': 'lower',
          'selector-max-type': 0,
        },
      } as Config,
      fix: true,
      configBasedir,
    });
    expect(result.errored).toEqual(false);
    expect(result.output).toEqual(source.replace('COLOR', 'color'));
  });

  it('should not error on single-line rules with prefixed or at-rule expressions', async () => {
    const source = `
      css\`
        .\${title} { color: red; }

        #\${id} { color: red; }

        .col-\${a}5 { color: red; }

        @keyframes \${name} { from { opacity: 0; } }

        [data-x="\${v}"] { color: red; }

        @media (min-width: \${bp}) { color: red; }

        @media (min-width: \${a}) and (max-width: \${b}) { color: red; }
      \`;
    `;
    const result = await stylelint.lint({
      code: source,
      config: {
        ...config,
        customSyntax: postcssLinaria,
      } as Config,
      configBasedir,
    });
    expect(result.results[0]?.warnings).toEqual([]);
    expect(result.errored).toEqual(false);
  });

  it('should keep class placeholders for compound and functional selector expressions', async () => {
    const source = `
      css\`
        div\${Title} { color: red; }

        &:not(\${Title}) { color: red; }

        :is(\${Title}) { color: red; }
      \`;
    `;
    const result = await stylelint.lint({
      code: source,
      config: {
        customSyntax: postcssLinaria,
        rules: {
          'selector-type-no-unknown': true,
          'selector-max-type': 1,
        },
      } as Config,
      configBasedir,
    });
    expect(result.results[0]?.warnings).toEqual([]);
    expect(result.errored).toEqual(false);
  });

  it('should lint prefixed selectors with pseudo-classes/elements and @media feature expressions', async () => {
    const source = `
      import { css } from '@linaria/core';

      const styles = css\`
        .\${title}:hover { color: red; }

        #\${id}::before { content: ""; }

        .col-\${a}:hover { color: red; }

        @media (\${feature}: 100px) { .a { color: red; } }
      \`;
    `;
    const result = await stylelint.lint({
      code: source,
      config: {
        ...config,
        customSyntax: postcssLinaria,
      } as Config,
      configBasedir,
    });
    expect(result.results[0]?.warnings).toEqual([]);
    expect(result.errored).toEqual(false);
  });

  it('should lint multi-line @media preludes and multi-line prefixed selector expressions', async () => {
    const source = `
      import { css } from '@linaria/core';

      const styles = css\`
        @media (min-width: \${a})
          and (max-width: \${b}) { color: red; }

        @media (min-width: \${
          a
        }) and (max-width: \${b}) { color: red; }

        .\${
          title
        } { color: red; }
      \`;
    `;
    const result = await stylelint.lint({
      code: source,
      config: {
        customSyntax: postcssLinaria,
        rules: {
          'selector-class-pattern': '^[a-z][a-z0-9-]*$',
          'selector-type-no-unknown': true,
        },
      } as Config,
      configBasedir,
    });
    expect(result.results[0]?.warnings).toEqual([]);
    expect(result.errored).toEqual(false);
  });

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
