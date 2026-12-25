# API

Linaria exposes a core `css` tag alongside a small set of helpers. `css` and `cx` are exported from `@linaria/core`, `styled` from `@linaria/react`, the atomic `css` from `@linaria/atomic` and `collect` from `@linaria/server`.

## Client APIs

### `css`

String tag for tagged template literals consisting of CSS code. The tagged template literal is evaluated to a unique class name at build time by [WyW-in-JS](https://wyw-in-js.dev):

```js
import { css } from '@linaria/core';

const flower = css`
  display: inline;
  color: violet;
`;

// After the build: flower === 'f1gi5d93', or 'flower_f1gi5d93' with the `displayName` option
```

All rules inside the template literal are scoped to the class name, including media queries and animations. For example, we can declare CSS animation like so:

```js
import { css } from '@linaria/core';

const box = css`
  animation: rotate 1s linear infinite;

  @keyframes rotate {
    from {
      transform: rotate(0deg);
    }

    to {
      transform: rotate(360deg);
    }
  }
`;
```

### `cx(...classNames: Array<string | false | void | null | 0>) => string`

Takes a list of class names and returns a concatenated string with the class names. Falsy values are ignored. If several [atomic](./ATOMIC_CSS.md) class names set the same property under the same at-rules and selectors, only the last one is kept.

```js
import { css, cx } from '@linaria/core';

const cat = css`
  font-weight: bold;
`;

const yarn = css`
  color: violet;
`;

const fun = css`
  display: flex;
`;

function App({ isPlaying }) {
  return <Playground className={cx(cat, yarn, isPlaying && fun)} />;
}
```

Unlike the [`classnames`](https://www.npmjs.com/package/classnames) library, this doesn't handle objects. If you want or need the features of the `classnames` library, you can use it instead.

### `styled`

Helper to build React components. It allows you to write your components in a similar syntax as [`styled-components`](https://www.styled-components.com/).

[Typescript documentation and examples](./TYPESCRIPT.md) for the `styled` API is also available.

The syntax is similar to the `css` tag. Additionally, you can use function interpolations that receive the component's props:

```js
import { styled } from '@linaria/react';
import colors from './colors.json';

const Container = styled.div`
  background-color: ${colors.background};
  color: ${(props) => props.color};
  width: ${100 / 3}%;
  border: 1px solid red;

  &:hover {
    border-color: blue;
  }
`;
```

All rules inside the template literal are scoped to the component, similar to the `css` tag.

Dynamic function interpolations are replaced with CSS custom properties. A dynamic function interpolation will receive the `props` of the component as its argument and the returned result will be used as the value for the variable. Files that use `styled` import a tiny runtime helper, so that we don't duplicate the code for creating the component in all files.

You can also interpolate a component to refer to it:

```js
const Title = styled.h1`
  font-size: 36px;
`;

const Article = styled.article`
  font-size: 16px;

  /* this will evaluate to the selector that refers to `Title` */
  ${Title} {
    margin-bottom: 24px;
  }
`;
```

If you want to swap out the tag that's rendered, you can use the `as` prop:

```js
// Here `Button` is defined as a `button` tag
const Button = styled.button`
  background-color: rebeccapurple;
`;

// You can switch it to use an `a` tag with the `as` prop
<Button as="a" href="/get-started">
  Click me
</Button>;
```

If you wrap a custom component with `styled`, the `as` prop replaces that component. (A wrapped styled component is kept, with its styles, and gets the `as` prop itself.) Use `forwardedAs` to pass an `as` prop on to the wrapped component instead:

```tsx
type LinkProps = {
  as?: React.ElementType;
  children?: React.ReactNode;
  className?: string;
};

const Link = ({ as: Tag = 'a', ...props }: LinkProps) => <Tag {...props} />;

const StyledLink = styled(Link)`
  color: rebeccapurple;
`;

// `Link` is still rendered, and it receives `as="button"`
<StyledLink forwardedAs="button">Click me</StyledLink>;
```

`forwardedAs` always becomes the `as` prop of the component that is rendered: the wrapped one, or the one that `as` renders instead. It is never passed to an HTML tag, so it has no effect on components created from one, such as `styled.button`, or when `as` is a tag name. In TypeScript, a wrapped component takes `forwardedAs` only if it has an `as` prop of its own, and with the type of that prop.

You can also decorate another styled component with `styled`:

```js
const Button = styled.button`
  background-color: rebeccapurple;
`;

// The background-color in FancyButton will take precedence
const FancyButton = styled(Button)`
  background-color: black;
`;
```

### Atomic `css`

In addition to `css` from `@linaria/core`, the `@linaria/atomic` package exports its own `css` template literal which produces _atomic_ styles. See [the atomic css documentation](./ATOMIC_CSS.md) on this for more information.

## Server APIs (`@linaria/server`)

### `collect(html: string, css: string, classnameModifiers?: { ignoredClasses?: string[]; blockedClasses?: string[] }) => { critical: string; other: string }`

Takes HTML and CSS strings and splits the CSS into the critical part, used in the page, and the rest, by analyzing the class names. It can be used to determine critical CSS for server side rendering.

```js
import { collect } from '@linaria/server';

const css = fs.readFileSync('./dist/styles.css', 'utf8');
const html = ReactDOMServer.renderToString(<App />);
const { critical, other } = collect(html, css);

// critical – returns critical CSS for given html
// other – returns the rest of styles
```

The optional third argument takes two lists of class names: a class in `ignoredClasses` does not make a rule critical when it is found in the HTML, and a rule whose selector starts with a class and contains a class from `blockedClasses` is never critical.

This will only detect critical CSS based on class names, so if you have any other type of selectors, they'll get added to the critical CSS.

Also note that extracting critical CSS this way will change the order of class names. It's not a problem if you're primarily using Linaria for styling. However if you're using a third party framework which imports its own CSS, then it's not recommended to use this helper on the extracted CSS.
