import StyledProcessor from '../src/processors/styled';

const getPropsFor = (component: StyledProcessor['component']) =>
  // @ts-expect-error getProps is protected
  StyledProcessor.prototype.getProps.call({
    displayName: 'Test',
    className: 'test',
    component,
    interpolations: [],
  });

describe('StyledProcessor.getProps', () => {
  it.each(['path', 'circle', 'rect', 'g', 'svg'])(
    'sets propsAsIs to false for SVG tag <%s>',
    (tag) => {
      expect(getPropsFor(tag).propsAsIs).toBe(false);
    }
  );

  it.each(['div', 'span', 'a'])(
    'sets propsAsIs to false for HTML tag <%s>',
    (tag) => {
      expect(getPropsFor(tag).propsAsIs).toBe(false);
    }
  );

  it.each(['custom-element', ''])(
    'sets propsAsIs to true for non-standard tag <%s>',
    (tag) => {
      expect(getPropsFor(tag).propsAsIs).toBe(true);
    }
  );

  it('sets propsAsIs to true for wrapped component', () => {
    expect(
      getPropsFor({ node: {} as any, source: 'CustomComponent' }).propsAsIs
    ).toBe(true);
  });
});
