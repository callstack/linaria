/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * This file contains a runtime version of `styled` component. Responsibilities of the component are:
 * - returns ReactElement based on HTML tag used with `styled` or custom React Component
 * - injects classNames for the returned component
 * - injects CSS variables used to define dynamic styles based on props
 */
import validAttr from '@emotion/is-prop-valid';
import { createElement, forwardRef } from 'react';
import type React from 'react';

import { cx } from '@linaria/core';
import type { CSSProperties } from '@linaria/core';

type WYWEvalMeta = { __wyw_meta: unknown }; // simplified version of WYWEvalMeta from @wyw-in-js/shared

export type NoInfer<A> = [A][A extends any ? 0 : never];

type Component<TProps> =
  | ((props: TProps) => unknown)
  | { new (props: TProps): unknown };

type Has<T, TObj> = [T] extends [TObj] ? T : T & TObj;

// `styled` copies the keys of `style` next to the CSS variables and never reads its values.
// They can be wider than in CSSProperties, e.g. Framer Motion also accepts motion values there.
// `length` keeps out a `style` that is not a plain object: a string, a function or an array.
type StyleObject = { [K in keyof React.CSSProperties]?: unknown } & {
  length?: never;
};

type CSSVariableValue = string | number | null | void;

type Options = {
  atomic?: boolean;
  class: string;
  name: string;
  propsAsIs: boolean;
  vars?: {
    [key: string]: [
      CSSVariableValue | ((props: unknown) => CSSVariableValue),
      string | void,
    ];
  };
};

const isCapital = (ch: string): boolean => ch.toUpperCase() === ch;
const filterKey =
  <TExclude extends keyof any>(keys: TExclude[]) =>
  <TAll extends keyof any>(key: TAll): key is Exclude<TAll, TExclude> =>
    keys.indexOf(key as any) === -1;

export const omit = <T extends Record<string, unknown>, TKeys extends keyof T>(
  obj: T,
  keys: TKeys[]
): Omit<T, TKeys> => {
  const res = {} as Omit<T, TKeys>;
  Object.keys(obj)
    .filter(filterKey(keys))
    .forEach((key) => {
      res[key] = obj[key];
    });

  return res;
};

function filterProps<T extends Record<string, unknown>, TKeys extends keyof T>(
  asIs: boolean,
  props: T,
  omitKeys: TKeys[]
): Partial<Omit<T, TKeys>> {
  const filteredProps = omit(props, omitKeys) as Partial<T>;

  if (!asIs) {
    /**
     * A failsafe check for esModule import issues
     * if validAttr !== 'function' then it is an object of { default: Fn }
     */
    const interopValidAttr =
      typeof validAttr === 'function' ? { default: validAttr } : validAttr;

    Object.keys(filteredProps).forEach((key) => {
      if (!interopValidAttr.default(key)) {
        // Don't pass through invalid attributes to HTML elements
        delete filteredProps[key];
      }
    });
  }

  return filteredProps;
}

const warnIfInvalid = (value: unknown, componentName: string) => {
  if (process.env.NODE_ENV !== 'production') {
    if (
      typeof value === 'string' ||
      // eslint-disable-next-line no-self-compare,no-restricted-globals
      (typeof value === 'number' && isFinite(value))
    ) {
      return;
    }

    const stringified =
      typeof value === 'object' ? JSON.stringify(value) : String(value);

    // eslint-disable-next-line no-console
    console.warn(
      `An interpolation evaluated to '${stringified}' in the component '${componentName}', which is probably a mistake. You should explicitly cast or transform the value to a string.`
    );
  }
};

interface IProps {
  [props: string]: unknown;
  className?: string;
  style?: Record<string, string>;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {}
  }
}

let idx = 0;

type GlobalJSXIntrinsicElements = JSX.IntrinsicElements;

declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements extends GlobalJSXIntrinsicElements {}
  }
}

type IntrinsicElements = React.JSX.IntrinsicElements;

// Components with props are not allowed
function styled(
  componentWithStyle: () => any
): (error: 'The target component should have a className prop') => void;
// Property-based interpolation is allowed only if `style` property exists
function styled<
  TProps extends Has<TMustHave, { style?: StyleObject }>,
  TMustHave extends { style?: StyleObject },
  TConstructor extends Component<TProps>,
>(
  componentWithStyle: TConstructor & Component<TProps>
): ComponentStyledTagWithInterpolation<TProps, TConstructor>;
// If styled wraps custom component, that component should have className property
function styled<
  TProps extends Has<TMustHave, { className?: string }>,
  TMustHave extends { className?: string },
  TConstructor extends Component<TProps>,
>(
  componentWithoutStyle: TConstructor & Component<TProps>
): ComponentStyledTagWithoutInterpolation<TProps, TConstructor>;
function styled<TName extends keyof IntrinsicElements>(
  tag: TName
): HtmlStyledTag<TName>;
function styled(
  component: 'The target component should have a className prop'
): never;
function styled(tag: any): any {
  let mockedClass = '';

  if (process.env.NODE_ENV === 'test') {
    // eslint-disable-next-line no-plusplus
    mockedClass += `mocked-styled-${idx++}`;
    if (tag && tag.__wyw_meta && tag.__wyw_meta.className) {
      mockedClass += ` ${tag.__wyw_meta.className}`;
    }
  }

  return (options: Options) => {
    if (
      process.env.NODE_ENV !== 'production' &&
      process.env.NODE_ENV !== 'test'
    ) {
      if (Array.isArray(options)) {
        // We received a strings array since it's used as a tag
        throw new Error(
          'Using the "styled" tag in runtime is not supported. Make sure you have set up the Babel plugin correctly. See https://github.com/callstack/linaria#setup'
        );
      }
    }

    const render = (props: any, ref: any) => {
      const {
        as: component = tag,
        forwardedAs,
        class: className = mockedClass,
      } = props;
      const shouldKeepProps =
        options.propsAsIs === undefined
          ? !(
              typeof component === 'string' &&
              component.indexOf('-') === -1 &&
              !isCapital(component[0])
            )
          : options.propsAsIs;
      const filteredProps: IProps = filterProps(shouldKeepProps, props, [
        'as',
        'forwardedAs',
        'class',
      ]);

      filteredProps.ref = ref;
      filteredProps.className = options.atomic
        ? cx(options.class, filteredProps.className || className)
        : cx(filteredProps.className || className, options.class);

      const { vars } = options;

      if (vars) {
        const style: Record<string, string> = {};

        // eslint-disable-next-line guard-for-in,no-restricted-syntax
        for (const name in vars) {
          const variable = vars[name];
          const result = variable[0];
          const unit = variable[1] || '';
          const value = typeof result === 'function' ? result(props) : result;

          if (value != null) {
            warnIfInvalid(value, options.name);

            style[`--${name}`] = `${value}${unit}`;
          }
        }

        const ownStyle = filteredProps.style || {};
        const keys = Object.keys(ownStyle);
        if (keys.length > 0) {
          keys.forEach((key) => {
            style[key] = ownStyle[key];
          });
        }

        filteredProps.style = style;
      }

      if ((tag as any).__wyw_meta && tag !== component) {
        // If the underlying tag is a styled component, forward the `as` prop
        // Otherwise the styles from the underlying component will be ignored
        filteredProps.as = component;
        // The underlying styled component renders `component`,
        // so it is the one that hands `forwardedAs` on to it.
        if (forwardedAs !== undefined) {
          filteredProps.forwardedAs = forwardedAs;
        }

        return createElement(tag, filteredProps);
      }

      if (forwardedAs !== undefined && typeof component !== 'string') {
        // `forwardedAs` becomes the `as` prop of the rendered component:
        // the wrapped one, or the one that `as` renders instead.
        // An HTML tag never receives it.
        filteredProps.as = forwardedAs;
      }

      return createElement(component, filteredProps);
    };

    const Result = forwardRef
      ? forwardRef(render)
      : // React.forwardRef won't available on older React versions and in Preact
        // Fallback to a innerRef prop in that case
        (props: any) => {
          const rest = omit(props, ['innerRef']);
          return render(rest, props.innerRef);
        };

    (Result as any).displayName = options.name;

    // These properties will be read by the babel plugin for interpolation
    (Result as any).__wyw_meta = {
      className: options.class || mockedClass,
      extends: tag,
    };

    return Result;
  };
}

type FunctionComponentStatic<
  TProps,
  TKey extends PropertyKey,
> = TKey extends keyof React.FunctionComponent<TProps>
  ? React.FunctionComponent<TProps>[TKey]
  : never;

// Avoid materializing every intrinsic element's props while TypeScript inspects
// an unresolved polymorphic component. A concrete `as` still selects its props.
type IntrinsicElementProps<TName extends keyof IntrinsicElements> =
  keyof IntrinsicElements extends TName ? unknown : IntrinsicElements[TName];

type StyledComponentWithAs<TProps> = {
  // Tried first so that inference in JSX does not have to go through the generic `as` overload.
  (
    props: TProps & { as?: undefined; forwardedAs?: React.ElementType },
    context?: any
  ): ReturnType<React.FunctionComponent<TProps>>;
  <TAs extends keyof IntrinsicElements>(
    props: TProps & {
      as: TAs;
      forwardedAs?: React.ElementType;
    } & NoInfer<IntrinsicElementProps<TAs>>,
    context?: any
  ): ReturnType<React.FunctionComponent>;
  (
    props: TProps & {
      as?: React.ElementType;
      forwardedAs?: React.ElementType;
    },
    context?: any
  ): ReturnType<React.FunctionComponent<TProps>>;
  contextTypes?: FunctionComponentStatic<TProps, 'contextTypes'>;
  defaultProps?: FunctionComponentStatic<
    TProps & { as?: React.ElementType },
    'defaultProps'
  >;
  displayName?: FunctionComponentStatic<TProps, 'displayName'>;
  propTypes?: FunctionComponentStatic<
    TProps & { as?: React.ElementType },
    'propTypes'
  >;
};

export type StyledComponent<T> = WYWEvalMeta &
  ([T] extends [React.FunctionComponent<any>] ? T : StyledComponentWithAs<T>);

type StaticPlaceholder = string | number | CSSProperties | WYWEvalMeta;

export type HtmlStyledTag<TName extends keyof IntrinsicElements> = <
  TAdditionalProps = Record<never, unknown>,
>(
  strings: TemplateStringsArray,
  ...exprs: Array<
    | StaticPlaceholder
    | ((
        // Without Omit here TS tries to infer TAdditionalProps
        // from a component passed for interpolation
        props: IntrinsicElements[TName] & Omit<TAdditionalProps, never>
      ) => string | number)
  >
) => StyledComponent<IntrinsicElements[TName] & TAdditionalProps>;

// `forwardedAs` reaches the wrapped component as its own `as` prop, so it is
// accepted only by a component that has an `as` prop, and with that prop's type.
// The wrapped component's own signatures stay first, which keeps its generics and
// overloads for every call without `forwardedAs`. A styled component takes
// `forwardedAs` in its own signatures already.
type ForwardedAsProps<TProps> = TProps & {
  forwardedAs?: TProps['as' & keyof TProps];
};

type WithForwardedAs<TProps, TOrigCmp> = [TOrigCmp] extends [WYWEvalMeta]
  ? TOrigCmp
  : 'as' extends keyof TProps
  ? TOrigCmp &
      ([TOrigCmp] extends [abstract new (...args: any) => infer TInstance]
        ? new (
            props: ForwardedAsProps<TProps>
          ) => TInstance & { props: ForwardedAsProps<TProps> }
        : (
            props: ForwardedAsProps<TProps>,
            context?: any
          ) => ReturnType<React.FunctionComponent<TProps>>)
  : TOrigCmp;

type ComponentStyledTagWithoutInterpolation<TProps, TOrigCmp> = (
  strings: TemplateStringsArray,
  ...exprs: Array<
    | StaticPlaceholder
    | ((props: 'The target component should have a style prop') => never)
  >
) => WYWEvalMeta & WithForwardedAs<TProps, TOrigCmp>;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
type ComponentStyledTagWithInterpolation<TTrgProps, TOrigCmp> = <OwnProps = {}>(
  strings: TemplateStringsArray,
  ...exprs: Array<
    | StaticPlaceholder
    | ((props: NoInfer<OwnProps & TTrgProps>) => string | number)
  >
) => keyof OwnProps extends never
  ? WYWEvalMeta & WithForwardedAs<TTrgProps, TOrigCmp>
  : StyledComponent<OwnProps & TTrgProps>;

export type StyledJSXIntrinsics = {
  readonly [P in keyof IntrinsicElements]: HtmlStyledTag<P>;
};

export type Styled = typeof styled & StyledJSXIntrinsics;

export default (process.env.NODE_ENV !== 'production'
  ? new Proxy(styled, {
      get(o, prop: keyof IntrinsicElements) {
        return o(prop);
      },
    })
  : styled) as Styled;
