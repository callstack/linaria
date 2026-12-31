import { createPlaceholder, placeholderText } from '../src/util';

describe('createPlaceholder', () => {
  it('should create a placeholder for a selector expression', () => {
    const expressionCounter = 0;
    const sourceAsString = `
      const expr = '@media (min-width: 100px)';
      css\`
        $\{expr} {
          color: black;
        }
      \`;
    `;
    const indexAfterExpression = sourceAsString.indexOf('}') + 1;
    const result = createPlaceholder(
      expressionCounter,
      sourceAsString,
      indexAfterExpression
    );
    expect(result).toEqual(`.${placeholderText}${expressionCounter}`);
  });

  it('should create a placeholder for a selector expression in a CRLF file', () => {
    const sourceAsString = `
      css\`
        \${expr} {
          color: black;
        }
      \`;
    `.replace(/\n/g, '\r\n');
    const indexAfterExpression = sourceAsString.indexOf('}') + 1;
    const result = createPlaceholder(0, sourceAsString, indexAfterExpression);
    expect(result).toEqual(`.${placeholderText}0`);
  });

  it('should create a placeholder for a selector expression in a single-line rule', () => {
    const sourceAsString = `
      const expr = '.foo';
      css\`
        \${expr} { color: black; }
      \`;
    `;
    const indexAfterExpression = sourceAsString.indexOf('}') + 1;
    const result = createPlaceholder(0, sourceAsString, indexAfterExpression);
    expect(result).toEqual(`.${placeholderText}0`);
  });

  it('should create a placeholder for a selector expression without newlines', () => {
    const sourceAsString = 'css`${expr} { color: black; }`';
    const indexAfterExpression = sourceAsString.indexOf('}') + 1;
    const result = createPlaceholder(0, sourceAsString, indexAfterExpression);
    expect(result).toEqual(`.${placeholderText}0`);
  });

  it('should create a placeholder for a value expression without newlines', () => {
    const sourceAsString = 'css`color: ${expr};`';
    const indexAfterExpression = sourceAsString.indexOf('}') + 1;
    const result = createPlaceholder(0, sourceAsString, indexAfterExpression);
    expect(result).toEqual(`${placeholderText}0`);
  });

  it.each([
    'css`.a { color: ${x}; } .b { color: red; }`',
    'css`.a { color: ${x} } .b { color: red; }`',
    'css`color: ${x}; &:hover { color: red; }`',
    'css`\n  color: ${x}; &:hover {\n    color: red;\n  }\n`',
  ])(
    'should not classify a value followed by another rule on the same line as a selector: %s',
    (sourceAsString) => {
      const indexAfterExpression = sourceAsString.indexOf('}') + 1;
      const result = createPlaceholder(0, sourceAsString, indexAfterExpression);
      expect(result).toEqual(`${placeholderText}0`);
    }
  );

  it.each([
    'const a = css`color: ${c};`; const f = () => { return 1; };',
    'const a = css`color: ${c}`; const f = () => { return 1; };',
    'const a = css`color: ${c}`; const f = () => {\n  return 1;\n};',
    '<div className={css`color: ${c}`} style={{ margin: 0 }} />',
  ])(
    'should not count JS/JSX braces after a closing backtick on the same line: %s',
    (sourceAsString) => {
      const indexAfterExpression = sourceAsString.indexOf('}') + 1;
      const result = createPlaceholder(0, sourceAsString, indexAfterExpression);
      expect(result).toEqual(`${placeholderText}0`);
    }
  );

  it.each([
    ['css`.${title} { color: red; }`', `${placeholderText}0`],
    ['css`#${id} { color: red; }`', `${placeholderText}0`],
    ['css`.col-${a}5 { color: red; }`', `${placeholderText}0z`],
    ['css`@keyframes ${name} { from { opacity: 0; } }`', `${placeholderText}0`],
    ['css`[data-x=${v}] { color: red; }`', `${placeholderText}0`],
    ['css`[data-x="${v}"] { color: red; }`', `${placeholderText}0`],
    ['css`@media (min-width: ${bp}) { color: red; }`', `${placeholderText}0`],
    ['css`div:${pseudo} { color: red; }`', `${placeholderText}0`],
    ['css`div:nth-child(${n}) { color: red; }`', `${placeholderText}0`],
    ['css`li:nth-child(2n + ${n}) { color: red; }`', `${placeholderText}0`],
    ['css`div:lang(${lang}) { color: red; }`', `${placeholderText}0`],
    ['css`div:lang(en, ${lang}) { color: red; }`', `${placeholderText}0`],
    ['css`div:dir(${dir}) { color: red; }`', `${placeholderText}0`],
  ])(
    'should not prefix a dot for prefixed or at-rule expressions: %s',
    (sourceAsString, expected) => {
      const indexAfterExpression = sourceAsString.indexOf('}') + 1;
      const result = createPlaceholder(0, sourceAsString, indexAfterExpression);
      expect(result).toEqual(expected);
    }
  );

  it.each([
    'css`li:nth-child(${a}n + ${b}) { color: red; }`',
    'css`li:nth-child(${fn()}n + ${b}) { color: red; }`',
  ])(
    'should not prefix a dot for a second expression inside :nth-child(): %s',
    (sourceAsString) => {
      const firstIndexAfterExpression = sourceAsString.indexOf('}') + 1;
      const secondIndexAfterExpression =
        sourceAsString.indexOf('}', firstIndexAfterExpression) + 1;
      expect(
        createPlaceholder(1, sourceAsString, secondIndexAfterExpression)
      ).toEqual(`${placeholderText}1`);
    }
  );

  it('should not prefix a dot for a second expression in an at-rule prelude', () => {
    const sourceAsString =
      'css`@media (min-width: ${a}) and (max-width: ${b}) { color: red; }`';
    const firstIndexAfterExpression = sourceAsString.indexOf('}') + 1;
    const secondIndexAfterExpression =
      sourceAsString.indexOf('}', firstIndexAfterExpression) + 1;
    expect(
      createPlaceholder(1, sourceAsString, secondIndexAfterExpression)
    ).toEqual(`${placeholderText}1`);
  });

  it.each([
    'css`div${Title} { color: red; }`',
    'css`&:not(${Title}) { color: red; }`',
    'css`:is(${Title}) { color: red; }`',
    'css`li:nth-child(2n + 1 of ${Title}) { color: red; }`',
  ])(
    'should keep dot prefix for compound and selector-list pseudo-class expressions: %s',
    (sourceAsString) => {
      const indexAfterExpression = sourceAsString.indexOf('}') + 1;
      const result = createPlaceholder(0, sourceAsString, indexAfterExpression);
      expect(result).toEqual(`.${placeholderText}0`);
    }
  );

  it.each([
    'css`@keyframes ${name} { from { opacity: 0; } } ${Sel} { color: blue; }`',
    'css`@media (min-width: ${bp}) { color: red; } ${Sel} { color: blue; }`',
  ])(
    'should keep dot prefix for a selector after a closed at-rule block on the same line: %s',
    (sourceAsString) => {
      const indexAfterExpression = sourceAsString.indexOf('${Sel}') + 6;
      expect(
        createPlaceholder(1, sourceAsString, indexAfterExpression)
      ).toEqual(`.${placeholderText}1`);
    }
  );

  it.each([
    'css`.${title}:hover { color: red; }`',
    'css`#${id}::before { content: ""; }`',
    'css`.col-${a}:hover { color: red; }`',
  ])(
    'should not treat a prefixed selector followed by a pseudo-class/element as a property: %s',
    (sourceAsString) => {
      const indexAfterExpression = sourceAsString.indexOf('}') + 1;
      expect(
        createPlaceholder(0, sourceAsString, indexAfterExpression)
      ).toEqual(`${placeholderText}0`);
    }
  );

  it('should keep property placeholder for @media feature expression', () => {
    const sourceAsString =
      'css`@media (${feature}: 100px) { .a { color: red; } }`';
    const indexAfterExpression = sourceAsString.indexOf('}') + 1;
    expect(createPlaceholder(0, sourceAsString, indexAfterExpression)).toEqual(
      `--${placeholderText}0`
    );
  });

  it.each([
    [
      'multi-line @media prelude',
      'css`\n@media (min-width: ${a})\n  and (max-width: ${b}) { color: red; }\n`',
      '${b}',
    ],
    [
      'multi-line expression inside @media prelude',
      'css`\n@media (min-width: ${\n  a\n}) and (max-width: ${b}) { color: red; }\n`',
      '${b}',
    ],
    [
      'multi-line expression after selector prefix',
      'css`\n.${\n  title\n} { color: red; }\n`',
      '${\n  title\n}',
    ],
    [
      'multi-line expression after selector prefix before pseudo-class',
      'css`\n.${\n  title\n}:hover { color: red; }\n`',
      '${\n  title\n}',
    ],
    [
      'comment before @media prelude',
      'css`\n/* comment */ @media (min-width: ${a}) { color: red; }\n`',
      '${a}',
    ],
    [
      'preceding ruleset expression before @media prelude',
      'css`\n${mixin}\n@media (min-width: ${a}) { color: red; }\n`',
      '${a}',
    ],
  ])(
    'should not treat %s as a bare selector or property',
    (_label, sourceAsString, expr) => {
      const indexAfterExpression = sourceAsString.indexOf(expr) + expr.length;
      expect(
        createPlaceholder(0, sourceAsString, indexAfterExpression)
      ).toEqual(`${placeholderText}0`);
    }
  );

  it('should create a placeholder for a property expression', () => {
    const expressionCounter = 0;
    const sourceAsString = `
      const expr = 'color';
      css\`
        \${expr}: black;
      \`;
    `;
    const indexAfterExpression = sourceAsString.indexOf('}') + 1;
    const result = createPlaceholder(
      expressionCounter,
      sourceAsString,
      indexAfterExpression
    );
    expect(result).toEqual(`--${placeholderText}${expressionCounter}`);
  });

  it('should create a placeholder for a ruleset expression', () => {
    const expressionCounter = 0;
    const sourceAsString = `
      const expr = 'color: black';
      css\`
        $\{expr}
      \`;
    `;
    const indexAfterExpression = sourceAsString.indexOf('}') + 1;
    const result = createPlaceholder(
      expressionCounter,
      sourceAsString,
      indexAfterExpression
    );
    expect(result).toEqual(`/* ${placeholderText}:${expressionCounter} */`);
  });

  it('should create a placeholder for a value expression', () => {
    const expressionCounter = 0;
    const sourceAsString = `
      const expr = 'black';
      css\`
        color: \${expr};
      \`;
    `;
    const indexAfterExpression = sourceAsString.indexOf('}') + 1;
    const result = createPlaceholder(
      expressionCounter,
      sourceAsString,
      indexAfterExpression
    );
    expect(result).toEqual(`${placeholderText}${expressionCounter}`);
  });

  it.each(['80', 'z1'])(
    'should end the index when the expression is followed by %s',
    (suffix) => {
      const sourceAsString = `
      css\`
        color: \${expr}${suffix};
      \`;
    `;
      const indexAfterExpression = sourceAsString.indexOf('}') + 1;
      const result = createPlaceholder(0, sourceAsString, indexAfterExpression);
      expect(result).toEqual(`${placeholderText}0z`);
    }
  );
});
