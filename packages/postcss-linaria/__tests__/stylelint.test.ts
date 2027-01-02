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

  it.each([
    ['decorated.ts', '@register class Theme {}'],
    ['exported.ts', 'export @register class Theme {}'],
    ['parameter.ts', 'class Theme { constructor(@Inject(Api) api: Api) {} }'],
    [
      'exported-parameter.ts',
      'export @register class Theme { constructor(@Inject(Api) api: Api) {} }',
    ],
    ['accessor.ts', 'class Theme { accessor color = "red"; }'],
    ['theme.ts', 'const color = <string>value;'],
    ['theme.mts', 'const color = <string>value;'],
    ['theme.cts', 'const color = <string>value;'],
    ['theme.tsx', 'const element = <div />;'],
    ['octal.js', 'const mode = 0755;'],
    ['reserved.js', "var package = require('./package.json');"],
  ])('should lint and fix styles in %s', async (codeFilename, prefix) => {
    const code = `${prefix}\ncss\`.foo { COLOR: #fff; }\`;`;
    const options = {
      code,
      codeFilename,
      config: {
        customSyntax: postcssLinaria,
        rules: { 'color-hex-length': 'long' },
      } as Config,
    };

    const result = await stylelint.lint(options);
    expect(result.errored).toBe(true);

    const fixed = await stylelint.lint({ ...options, fix: true });
    expect(fixed.output).toEqual(code.replace('#fff', '#ffffff'));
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
