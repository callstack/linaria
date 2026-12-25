# How it works

Linaria consists of 2 parts:

1. The tags `css` and `styled`, with the processors that describe how to compile them
2. [WyW-in-JS](https://wyw-in-js.dev), which transforms the code and integrates with bundlers

## Transform

The transform looks for `css` and `styled` tags in your code, extracts the CSS and returns it together with the transformed code. It also generates unique class names based on the hash of the file path and the position of the tag in the file.

> For the stages of the transform, see [How it works](https://wyw-in-js.dev/how-it-works) in the WyW-in-JS documentation.

When using the `styled` tag, function interpolations will be replaced with CSS custom properties. All other expressions, including imported values, are resolved at build time and inlined. If the same function is used multiple times with the same unit, the transform will create a single CSS custom property for it.

The functions used for the CSS custom properties are left in the file, and are passed to the helper which creates the React components. They receive the component's props and their return value will be used as the value for the CSS custom property. If the returned value isn't a string, it'll be converted to a string before setting the property; `null` and `undefined` leave the property unset. Inline styles are used to set the custom properties.

For example, if `./fonts` exports `families.serif` as `'Georgia, serif'` and `sizes.medium` as `16`, the transform will transpile this:

```js
import { styled } from '@linaria/react';
import { families, sizes } from './fonts';

const background = 'yellow';

export const Title = styled.h1`
  font-family: ${families.serif};
`;

export const Container = styled.div`
  font-size: ${sizes.medium}px;
  background-color: ${background};
  color: ${props => props.color};
  width: ${100 / 3}%;
  border: 1px solid red;

  &:hover {
    border-color: blue;
  }
`;
```

To this:

```js
import { styled } from '@linaria/react';
export const Title = /*#__PURE__*/styled('h1')({
  name: "Title",
  class: "tdk4b3t",
  propsAsIs: false
});
const _exp4 = () => (props => props.color);
export const Container = /*#__PURE__*/styled('div')({
  name: "Container",
  class: "c13ygqyk",
  propsAsIs: false,
  vars: {
    "c13ygqyk-0": [_exp4()]
  }
});
```

The extracted CSS will look something like this:

```css
.tdk4b3t {
  font-family: Georgia,serif;
}

.c13ygqyk {
  font-size: 16px;
  background-color: yellow;
  color: var(--c13ygqyk-0);
  width: 33.333333333333336%;
  border: 1px solid red;
}

.c13ygqyk:hover {
  border-color: blue;
}
```

If we encounter a valid unit directly after a function interpolation, it'll be passed to the helper so that the correct unit is used when setting the property. This allows you to write this:

```js
const Title = styled.h1`
  font-size: ${props => props.size}px;
`;
```

Instead of having to write this:

```js
const Title = styled.h1`
  font-size: ${props => props.size + 'px'};
`;
```

It's necessary since if we just replaced the interpolation as is, it wouldn't be a valid syntax:

```css
.t1aqh9tq {
  font-size: var(--t1aqh9tq-0)px; /* you can't have 'px' after the `var(..)` */
}
```

If we encounter a JS object when inlining, the JS object is assumed to be a style rule and converted to a CSS string before inlining it. For example, if you write this:

```js
const absoluteFill = {
  position: 'absolute',
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
};

const Container = styled.h1`
  background-color: papayawhip;

  ${Box} {
    ${absoluteFill}
  }
`;
```

It is equivalent to writing this:

```js
const Container = styled.h1`
  background-color: papayawhip;

  ${Box} {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
  }
`;
```

We support this usage because it allows you to use a library such as [polished.js](https://polished.js.org) which outputs object based styles along with Linaria.

By default, Linaria uses WyW's `eval.strategy: "hybrid"` mode. WyW first tries to resolve values statically from Linaria processor metadata, `staticBindings`, and statically resolvable imports. If a value cannot be proven statically, WyW falls back to build-time evaluation and includes the result in the generated CSS. Since fallback evaluation runs in Node.js, do not rely on browser-specific APIs (the DOM is only emulated, see the [`happyDOM` feature](./FEATURE_FLAGS.md#happydom-feature)), runtime-only globals, or Node built-in modules such as `fs`. To keep build output consistent, avoid side effects in evaluated expressions and keep them pure.

You might want to skip evaluating a certain interpolation if you're using a browser API, a global variable which is only available at runtime, or a module which breaks when evaluating in the sandbox for some reason. To skip evaluating an interpolation in a `styled` tag, you can wrap it in a function, like so:

```js
const Box = styled.h1`
  height: ${() => window.innerHeight * 2}px;
`;
```

But keep in mind that if you're doing SSR for your app, this won't work with SSR. In this particular case, better option will be to use the `calc` function along with the `vh` unit for the viewport height (e.g. `calc(100vh * 2)`).

### Evaluators

Linaria relies on WyW strategies for resolving interpolated values:

- `hybrid` is the default in Linaria 8 / WyW 2. It resolves statically provable values without starting the evaluator, then falls back to evaluator execution for unresolved dynamic values.
- `execute` uses evaluator-only behavior and is the compatibility escape hatch for projects that depend on build-time side effects or exact import execution order.
- `static` is a strict validation mode that rejects fallback to evaluator execution.

If an interpolated value or one of its dependencies is imported from another module, WyW processes that module according to the configured strategy. In `hybrid` mode, the imported value may be resolved statically; otherwise WyW falls back to the evaluator. Modules matched by a rule with the action `'ignore'` in [the Linaria config](./CONFIGURATION.md#options) are not processed.

To replace a heavy or browser-only library during evaluation, mock it with `importOverrides`:

```js
module.exports = {
  importOverrides: {
    'some-browser-only-lib': { mock: './src/__mocks__/some-browser-only-lib.ts' },
  },
};
```

See [`importOverrides`](https://wyw-in-js.dev/configuration#importoverrides) in the WyW-in-JS documentation.

## Bundler integration

Plugins for bundlers such as webpack and Rollup run the transform on each file and pass the extracted CSS, with a source map if the `sourceMap` option is on, to the bundler as a separate CSS module that the transformed code imports. The bundler then processes the CSS (e.g. `css-loader` in case of webpack) to generate the final CSS.
