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
