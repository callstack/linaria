import { transform } from '@wyw-in-js/transform';

import preprocessor from '../src/preprocessor';

jest.mock('@wyw-in-js/transform', () => ({
  transform: jest.fn(),
}));

const mockedTransform = transform as jest.MockedFunction<typeof transform>;

describe('@linaria/stylelint preprocessor', () => {
  beforeEach(() => {
    mockedTransform.mockReset();
  });

  it('maps warning lines accurately across multiple style blocks', async () => {
    mockedTransform.mockResolvedValue({
      code: '',
      rules: {
        '.first': {
          className: 'first',
          cssText: '\n  color: red;\n',
          displayName: 'first',
          start: { line: 3, column: 15 },
        },
        '.second': {
          className: 'second',
          cssText: '\n  background: blue;\n  padding: 4px;\n',
          displayName: 'second',
          start: { line: 15, column: 16 },
        },
        '.third': {
          className: 'third',
          cssText: '\n  border: 1px solid green;\n',
          displayName: 'third',
          start: { line: 30, column: 15 },
        },
      },
      replacements: [],
    } as any);

    const proc = preprocessor();
    const css = await proc.code('', 'test.ts');
    const lines = css.split('\n');

    const firstDeclLine = lines.findIndex((l) => l.includes('color: red;')) + 1;
    const secondDeclLine =
      lines.findIndex((l) => l.includes('background: blue;')) + 1;
    const secondDecl2Line =
      lines.findIndex((l) => l.includes('padding: 4px;')) + 1;
    const thirdDeclLine =
      lines.findIndex((l) => l.includes('border: 1px solid green;')) + 1;

    const result = proc.result(
      {
        errored: true,
        warnings: [
          { line: firstDeclLine, column: 3, severity: 'error', text: 'w1' },
          { line: secondDeclLine, column: 3, severity: 'error', text: 'w2' },
          { line: secondDecl2Line, column: 3, severity: 'error', text: 'w3' },
          { line: thirdDeclLine, column: 3, severity: 'error', text: 'w4' },
        ],
      },
      'test.ts'
    );

    expect(result.warnings.map((w) => w.line)).toEqual([4, 16, 17, 31]);
  });

  it('maps warning lines after single-line blocks and rules without start', async () => {
    mockedTransform.mockResolvedValue({
      code: '',
      rules: {
        '.single': {
          className: 'single',
          cssText: ' color: red; ',
          displayName: 'single',
          start: { line: 2, column: 10 },
        },
        '.noStart': {
          className: 'noStart',
          cssText: '\n  margin: 0;\n',
          displayName: 'noStart',
          start: null,
        },
        '.after': {
          className: 'after',
          cssText: '\n  display: flex;\n',
          displayName: 'after',
          start: { line: 20, column: 10 },
        },
      },
      replacements: [],
    } as any);

    const proc = preprocessor();
    const css = await proc.code('', 'single.ts');
    const lines = css.split('\n');

    const singleLine = lines.findIndex((l) => l.includes('color: red;')) + 1;
    const afterLine = lines.findIndex((l) => l.includes('display: flex;')) + 1;

    const result = proc.result(
      {
        errored: true,
        warnings: [
          { line: singleLine, column: 1, severity: 'error', text: 'w1' },
          { line: afterLine, column: 3, severity: 'error', text: 'w2' },
        ],
      },
      'single.ts'
    );

    expect(result.warnings.map((w) => w.line)).toEqual([2, 21]);
  });

  it('handles empty or missing rules without throwing', async () => {
    mockedTransform.mockResolvedValueOnce({
      code: '',
      rules: {},
      replacements: [],
    } as any);

    const proc = preprocessor();
    expect(await proc.code('', 'empty.ts')).toBe('\n');
    expect(proc.result({ errored: false, warnings: [] }, 'empty.ts')).toEqual({
      errored: false,
      warnings: [],
    });

    mockedTransform.mockResolvedValueOnce({
      code: '',
      rules: undefined,
      replacements: [],
    } as any);

    expect(await proc.code('', 'none.ts')).toBe('');
  });
});
