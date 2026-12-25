# Change Log

## 8.5.3

### Patch Changes

- fc9a403: Keep a component that is defined inside the `styled` call. `styled((props) => <b {...props} />)` and `styled(function Title(props) { … })` were compiled to `styled(() => {})`, so the component rendered nothing. Such a component now runs, so a `css` or `styled` call inside it throws an error.
  - @linaria/core@8.5.3

## 8.5.2

### Patch Changes

- 3af0fa9: Allow function interpolations in `styled(Component)` when the component's `style` prop accepts more than `CSSProperties`, e.g. `motion.div` from Framer Motion.
  - @linaria/core@8.5.2

## 8.5.1

### Patch Changes

- @linaria/core@8.5.1

## 8.5.0

### Minor Changes

- 2dcf661: Update WyW dependencies to 2.8.0

  The `@wyw-in-js/*` dependencies move from 2.7.2 to 2.8.0. Linaria styles are compiled by the WyW integration of your bundler, and each integration depends on an exact version of `@wyw-in-js/transform`, so update `@wyw-in-js/vite`, `@wyw-in-js/webpack-loader` or the integration you use to 2.8.0 as well: the build runs the transform that the integration installs.

  Changes from this release that reach Linaria builds:

  - `@wyw-in-js/transform` depends on `happy-dom` 21, which fixes GHSA-c8p4-j97h-3vg8 and GHSA-834v-8h66-3h79. Code evaluated at build time no longer loads external stylesheets or iframe pages: `<link rel="stylesheet">` and `<iframe>` elements it creates fire an `error` event instead of sending a request.
  - Values re-exported through `export *` are resolved statically when exactly one star source exports the name, so `eval.strategy: 'static'` no longer fails on them. An import from a barrel whose `export *` chain reaches an ignored module deeper than the first level no longer fails the build.
  - An error thrown while a module is evaluated reaches the build with its original `name` and its chain of `cause` errors.
  - When several `importOverrides` patterns match an import, the most specific one wins, as documented. A `mock` is resolved from the importing file first, so package imports (`#name`) and the self-reference of the importer's package work in it.
  - For a value resolved through `export *`, `dependencies` of a transform result list every file of the chain and every star source that was checked, so an edit of a neighbouring star source invalidates it.
  - A dev server that edits a file imported by styled modules no longer grows in memory on every edit.
  - With `@wyw-in-js/esbuild`, the CSS no longer stays stale in watch mode and with `rebuild()` after several edits of a dependency imported through another module; each rebuild starts with a cold transform cache.
  - With `@wyw-in-js/rollup`, processor diagnostics and transform warnings go through `this.warn`, so `--failAfterWarnings` and an `onwarn` handler that throws can fail the build on them.

  Two changes can alter the CSS of existing code or fail a build that passed. Local names are bound by the scopes of JavaScript and TypeScript when browser code is removed before evaluation: a local `window` or `document` declared in a `catch` clause, a `for` head, a `switch` case or a TypeScript namespace is evaluated as the local value, and a build that read a browser global at build time only because such a declaration leaked out of its scope, as in `for (const window of items) {}` followed by a top-level `window.innerWidth`, now fails. A `mock` of `importOverrides` that now resolves to a different module than before changes the CSS that depends on it.

  WyW 2.8.0 also adds an experimental host session API for bundler integrations; Linaria does not use it.

### Patch Changes

- Updated dependencies [2dcf661]
  - @linaria/core@8.5.0

## 8.4.0

### Minor Changes

- 0129dda0: Add the `forwardedAs` prop to styled components. It is passed to the wrapped component as its `as` prop, which makes it possible to change the element rendered by a wrapped component without replacing the component itself.

### Patch Changes

- 75e11a78: Update WyW dependencies to 2.7.2

  The `@wyw-in-js/*` dependencies move from 2.7.1 to 2.7.2. Linaria styles are compiled by the WyW integration of your bundler, and each integration depends on an exact version of `@wyw-in-js/transform`, so update `@wyw-in-js/vite`, `@wyw-in-js/webpack-loader` or the integration you use to 2.7.2 as well: the build runs the transform that the integration installs.

  Changes from this release that reach Linaria builds:

  - `@wyw-in-js/shared` and `@wyw-in-js/transform` depend on `minimatch` 11 instead of 9, so a fresh install no longer resolves a `minimatch` release affected by GHSA-g3hv-75wg-m249 (denial of service through globparts amplification), which has no fix in the 9.x line.
  - Build-time evaluation with DOM emulation (`features.happyDOM`, on by default) runs in a single JavaScript realm, so checks such as `[] instanceof Array` or `error instanceof TypeError` in evaluated code give the same results as with `happyDOM: false`.
  - A call to a function or class whose body assigns an outer binding with `=`, such as `let n = 0; function init() { n = 5; } init();`, is kept when a module is prepared for evaluation, so styles read the assigned value instead of the initial one.
  - Statements that read `new.target` are kept when a module is prepared for evaluation; before, they were removed as if they read `import.meta`.
  - An SSR check such as `typeof(window)`, `typeof (window as any)` or `typeof window!` is treated as `"undefined"` during build-time evaluation, as the bare `typeof window` already was.
  - The Rollup and esbuild integrations print processor diagnostics as warnings instead of dropping them.
  - Processor lookups and the waits between transform steps are cheaper in projects with many modules or many transforms in flight.

  Two changes can alter the CSS of existing code. With the default `hybrid` evaluation strategy, a module-level value that a function, constructor, method or callback changes while the module loads is now evaluated instead of resolved from its declaration: `let size = 0; function init() { size += 5; } init();` used to produce `0` and now produces `5`, and with the `static` strategy such a value now fails with the usual message about values it could not resolve. A module `var` that an interpolation reads above its declaration now gives the value that evaluation sees, as in the `execute` strategy.

- Updated dependencies [75e11a78]
  - @linaria/core@8.4.0

## 8.3.0

### Minor Changes

- da58d1a1: Update WyW dependencies to 2.7.1

  The `@wyw-in-js/*` dependencies move from 2.4 to 2.7.1, across the 2.5, 2.6 and 2.7 releases of WyW. Linaria styles are compiled by the WyW integration of your bundler, and each integration depends on an exact version of `@wyw-in-js/transform`, so update `@wyw-in-js/vite`, `@wyw-in-js/webpack-loader` or the integration you use to 2.7.1 as well: the build runs the transform that the integration installs.

  Changes from these releases that reach Linaria builds:

  - A fresh install no longer resolves the `minimatch` and `happy-dom` releases with known security advisories.
  - A destructuring declaration that the output still uses is kept, together with the helpers its default values and computed keys call. Before, the emitted module could throw a `ReferenceError` or read `undefined` bindings.
  - Interpolation functions that destructure, such as `${({ size }) => { const { radius } = sizes[size]; return radius; }}`, no longer fail with "local snapshot depends on executed side effects that cannot be safely hoisted".
  - A parameter or local variable that shares its name with an imported `css` or `styled` is no longer treated as a call of that tag.
  - A module that re-exports a value with `export { … } from` and also uses it in its own styles no longer loses its CSS when a module that imports it is built first.
  - A namespace import stored in an object, such as `export const theme = { colors: tokens }`, keeps the exports of the imported module during build-time evaluation instead of reading `undefined`.
  - Build-time evaluation handles `.js` dependencies that contain JSX, `.cts` dependencies with TypeScript syntax and browser globals behind TypeScript wrappers such as `(window as any).innerWidth`, and evaluates multi-line template literals exactly as written.
  - Builds where a loader changes a module before WyW, such as Storybook's `react-docgen-loader`, and builds that share one cache across concurrent transforms no longer fail with `AbortError: superseded`.
  - Watch builds (`vite build --watch`, Rollup and esbuild watch) rebuild a file when a module its styles are evaluated from changes, directly or through other modules. Rspack watch builds no longer emit the CSS of the previous build.
  - `styled()` of a component imported from another module no longer repeats the package lookup for every component. CSS extraction and the search for tag usages no longer slow down quadratically with the number of styles in a file, and the loop check of large module graphs no longer takes exponential time.
  - `@wyw-in-js/babel-preset` parses the transformed code with the syntax plugins of the file, so JSX and TypeScript files with Linaria styles no longer fail to compile.
  - With `@wyw-in-js/rollup`, a module from which no CSS is extracted gets its transformed code, so the runtime of a tag no longer ends up in the bundle.
  - In Vite dev, the generated CSS of a module requested with `?direct` is served as a stylesheet.
  - CSS source maps point at the right lines for rules that span several lines.

  An option set to `undefined` now counts as not set. If your bundler config passes `classNameSlug` or `displayName` as `undefined`, the value from the WyW config file applies instead, which can change the generated class names.

  WyW 2.6 adds opt-in worker threads for transforms (the `parallel` option of the Vite, esbuild and webpack integrations), and in WyW 2.7 an explicit `configFile` can be a `.mts` or `.cts` file.

### Patch Changes

- 1f2df814: Switch the build of the published `dist` files to tsdown; the file list, the export names and the module specifiers of every entry stay the same.
- 750656a1: Fix TypeScript inference for generic spread props on styled components (TS2698).
- 4bb1012c: Require minimatch ^9.0.7 so installs no longer resolve a minimatch version with known regular expression denial of service advisories.
- Updated dependencies [1f2df814]
- Updated dependencies [da58d1a1]
  - @linaria/core@8.3.0

## 8.2.0

### Minor Changes

- dcc996a4: Update WyW dependencies to 2.4.0.

### Patch Changes

- 0ddc4d6b: Declare built-in WyW semantics for the `css` and `styled` processors so static processor values can be resolved without evaluating their modules. Atomic `styled` uses the same target semantics, while atomic `css` keeps its post-extraction JS contract.
- Updated dependencies [0ddc4d6b]
- Updated dependencies [dcc996a4]
  - @linaria/core@8.2.0

## 8.1.1

### Patch Changes

- 08bb5fd1: Reduce TypeScript memory usage for polymorphic `as` props while preserving intrinsic element prop inference.
  - @linaria/core@8.1.1

## 8.1.0

### Minor Changes

- 63840d6b: Update WyW dependencies to 2.1.5.

### Patch Changes

- 45539fd0: Remove package dependencies that are no longer used by Linaria.
- 77647195: Omit dynamic CSS custom properties when a runtime interpolation returns `null` or `undefined`.
- be435e47: Increase selector specificity when styling React.lazy targets so wrapper styles can override lazy-loaded component CSS.
- 74a417b2: Add typing for intrinsic props selected through the polymorphic `as` prop on styled components.
- Updated dependencies [45539fd0]
- Updated dependencies [63840d6b]
  - @linaria/core@8.1.0

## 8.0.0

### Major Changes

- 9d49bef8: Release Linaria 8 with WyW 2.x stable dependencies and Node.js 22.12+ support.

  Linaria processors now expose WyW 2 static evaluation semantics, allowing the default `eval.strategy: "hybrid"` mode to resolve statically provable values before falling back to the evaluator. This keeps existing dynamic/runtime-only interpolation support while reducing evaluator work for values that can be resolved from static bindings and imports.

  Performance and stability:

  With the default hybrid mode, a large share of style computation now moves out of runtime-like evaluator execution and into analytical static evaluation. This reduces evaluator startup and module execution work, makes builds less sensitive to runtime-only side effects, and gives the pipeline a more stable foundation for further optimization. It also opens the path for substantially larger speedups as WyW moves more of the pipeline to Rust; see the [WyW roadmap](https://wyw-in-js.dev/stability#roadmap-high-level) for more detail.

  Migration notes:

  - Node.js 22.12 or newer is required.
  - `@wyw-in-js/transform` is updated to 2.0.2 to avoid duplicate CSS emitted for same-file processor bindings referenced from another processor template inside a local scope and to keep mixed static/processor object-member interpolations statically resolvable.
  - Top-level `evaluate` config should be migrated to `eval.strategy`. Use `execute` for evaluator-only compatibility, keep the default `hybrid` for static-first resolution with fallback, or use `static` to reject evaluator fallback.
  - Babel config and Babel resolver plugins are no longer used as an implicit module-resolution fallback during WyW evaluation. Move build-time alias handling to WyW configuration with `eval.customResolver`, `eval.resolver`, or `staticBindings`.
  - CSS rule emission order may change for cascade ties with identical specificity because WyW 2 uses the Oxc/static-first pipeline and can preserve/process imports differently. Make precedence explicit with selector specificity, composition, or source structure where order matters.

### Patch Changes

- Updated dependencies [9d49bef8]
  - @linaria/core@8.0.0

## 7.0.1

### Patch Changes

- b3331e45: Fix `styled.<tag>` typings in environments where only the React JSX runtime types are available (e.g. `jsx: react-jsx`).

## 7.0.0

### Major Changes

- ab11ebb7: BREAKING: bump `@wyw-in-js/*` dependencies to `^1.0.0` (stable).

  This release updates Linaria's build-time evaluation engine (WyW). See https://wyw-in-js.dev/stability for practical guidance and common pitfalls.

  Notes:

  - Linaria 7 requires Node.js 20+ (aligned with WyW 1.x).
  - If you import JSON from code that is evaluated by WyW, add `.json` to `extensions` and ensure `.json` is ignored by evaluation rules (so it's parsed as JSON, not by Babel).
  - Rollup users: WyW 1.x serializes `transform()` by default (`serializeTransform: true`). If you hit Rollup "Unexpected early exit" (unresolved plugin promises / deadlock during resolve), set `serializeTransform: false` (see `examples/rollup/rollup.config.mjs`).
  - WyW 1.x promotes fully-statically-evaluatable modules to `only: ['*']` and can re-evaluate modules when cached exports are incomplete (cached export values might not be reused).

### Patch Changes

- 654d8590: Fix TypeScript typings for React 17 projects using the automatic JSX runtime (`jsx: react-jsx`), so `styled.*` intrinsic components don’t incorrectly require `children`.
- Updated dependencies [ab11ebb7]
  - @linaria/core@7.0.0

## 6.3.0

### Minor Changes

- 281ca4f5: The new version of wyw-in-js, with the support of a configurable code remover, can help prevent compilation errors and improve build time.

### Patch Changes

- bd8d45fd: Support for React 19
- Updated dependencies [281ca4f5]
  - @linaria/core@6.3.0

## 6.2.1

### Patch Changes

- Updated dependencies [a3dcee2e]
  - @linaria/core@6.2.0

## 6.2.0

### Minor Changes

- fd60b5de: Fix for extending imported component #1378

## 6.1.0

### Minor Changes

- 8ba655d3: Bump wyw-in-js to 0.4.0. The full list of changes https://github.com/Anber/wyw-in-js/compare/%40wyw-in-js/transform%400.2.3...%40wyw-in-js/transform%400.4.0

### Patch Changes

- 8d4ebd33: chore: bump @wyw-in-js/\* packages
- Updated dependencies [8d4ebd33]
- Updated dependencies [8ba655d3]
  - @linaria/core@6.1.0

## 6.0.0

### Major Changes

- 2ac94b99: BREAKING CHANGE: Linaria has been migrated to wyw-in-js.

  # Migration Guide

  ## For Users

  The main breaking change is that all tooling has been moved from the `@linaria` scope to the `@wyw-in-js` scope. This means that you will need to update your dependencies as follows:

  | Old                      | New                       |
  | ------------------------ | ------------------------- |
  | @linaria/babel-preset    | @wyw-in-js/babel-preset   |
  | @linaria/cli             | @wyw-in-js/cli            |
  | @linaria/esbuild         | @wyw-in-js/esbuild        |
  | @linaria/rollup          | @wyw-in-js/rollup         |
  | @linaria/shaker          | discontinued              |
  | @linaria/vite            | @wyw-in-js/vite           |
  | @linaria/webpack4-loader | discontinued              |
  | @linaria/webpack5-loader | @wyw-in-js/webpack-loader |

  There is no longer a need to install `@linaria/shaker` as it is now part of `@wyw-in-js/transform`, which will be installed automatically with the bundler plugins.

  The configuration file has been renamed from `linaria.config.js` (`linariarc`) to `wyw-in-js.config.js` (`.wyw-in-jsrc`).

  ## For Custom Processor Developers

  Base classes for processors and most helpers have been moved to `@wyw-in-js/processor-utils`.

  All APIs that had `linaria` in their names have been renamed:

  - The field that stores meta information in runtime has been renamed from `__linaria` to `__wyw_meta`
  - The export with all interpolated values has been renamed from `__linariaPreval` to `__wywPreval`
  - The caller name in Babel has been renamed from `linaria` to `wyw-in-js`

  For additional information, please visit the [wyw-in-js.dev](https://wyw-in-js.dev).

### Patch Changes

- Updated dependencies [2ac94b99]
  - @linaria/core@6.0.0

## 5.0.3

### Patch Changes

- 4b083b7c: Fix compatibility with Webpack 4.

## 5.0.2

### Patch Changes

- 1e889937: fix: make StyledProcessor work on Windows
- Updated dependencies [4992c14d]
- Updated dependencies [70000ec8]
- Updated dependencies [1e889937]
- Updated dependencies [5a32f4fd]
- Updated dependencies [727dc2bd]
- Updated dependencies [25ba1344]
- Updated dependencies [5a32f4fd]
  - @linaria/utils@5.0.2
  - @linaria/tags@5.0.2
  - @linaria/core@5.0.2

## 5.0.1

### Patch Changes

- Updated dependencies [6fb6eb69]
  - @linaria/utils@5.0.1
  - @linaria/core@5.0.1
  - @linaria/tags@5.0.1

## 5.0.0

### Major Changes

- 88e07613: Rewritten dependecny tree processing with support for wildcard re-exports.
- cb853e14: All processing stages were merged into one generators-based processor. It allows the implementation of more complex workflows to support features like dynamic imports and re-exports.

### Minor Changes

- 9cb4143d: Refactoring of the 1st stage of transformation. It opens the road to processing wildcard reexports.

### Patch Changes

- 2a1e24a0: Upgrade TypeScript to 5.2
- Updated dependencies [9cb4143d]
- Updated dependencies [ae162f46]
- Updated dependencies [88e07613]
- Updated dependencies [b3ef8c1f]
- Updated dependencies [f8b9bff5]
- Updated dependencies [63902332]
- Updated dependencies [aa100453]
- Updated dependencies [2a1e24a0]
- Updated dependencies [16320d71]
- Updated dependencies [cb853e14]
  - @linaria/core@5.0.0
  - @linaria/tags@5.0.0
  - @linaria/utils@5.0.0

## 4.5.4

### Patch Changes

- Updated dependencies [10bcd241]
  - @linaria/utils@4.5.3
  - @linaria/core@4.5.4
  - @linaria/tags@4.5.4

## 4.5.3

### Patch Changes

- 79557248: Nothing has changed. Just moved some utils and types from babel to utils package.
- e59bf809: Shaker mistakenly counts references in types as valuable and keeps referenced variables alive.
- Updated dependencies [79557248]
- Updated dependencies [b191f543]
- Updated dependencies [e59bf809]
- Updated dependencies [520ba8da]
- Updated dependencies [ae3727f9]
- Updated dependencies [dca076ef]
  - @linaria/core@4.5.3
  - @linaria/tags@4.5.3
  - @linaria/utils@4.5.2

## 4.5.2

### Patch Changes

- Updated dependencies [85e74df6]
- Updated dependencies [1bf5c5b8]
  - @linaria/utils@4.5.1
  - @linaria/core@4.5.2
  - @linaria/tags@4.5.2

## 4.5.1

### Patch Changes

- ceca1611: Enable optimisation from #1276 for complex expressions such as `styled(Component as unknow)` or `styled(connect(Component))`.
- 13258306: Variables in props-based interpolation functions are no longer required for the evaluation stage.
  Here's an example:

  ```
  import { getColor } from "very-big-library";

  export const Box = styled.div\`
    color: ${props => getColor(props.kind)};
  \`;
  ```

  In versions prior to and including 4.5.0, the evaluator would attempt to import `getColor` from `very-big-library`, despite it having no relevance to style generation. However, in versions greater than 4.5.0, `very-big-library` will be ignored.

- Updated dependencies [ceca1611]
- Updated dependencies [13258306]
  - @linaria/tags@4.5.1
  - @linaria/core@4.5.1

## 4.5.0

### Minor Changes

- 16c057df: Breaking Change: Performance Optimization for `styled`

  When a component is wrapped in `styled`, Linaria needs to determine if that component is already a styled component. To accomplish this, the wrapped component is included in the list of variables for evaluation, along with the interpolated values used in styles. The issue arises when a wrapped component, even if it is not styled, brings along a substantial dependency tree. This situation is particularly evident when using `styled` to style components from third-party UI libraries.

  To address this problem, Linaria will now examine the import location of the component and check if there is an annotation in the `package.json` file of the package containing the components. This annotation indicates whether the package includes other Linaria components. If there is no such annotation, Linaria will refrain from evaluating the component.

  Please note that this Breaking Change solely affects developers of component libraries. In order for users to style components from your library, you must include the `linaria.components` property in the library's `package.json` file. This property should have a mask that covers all imported files with components. Here's an example of how to specify it:

  ```json
  "linaria": {
    "components": "**/*"
  }
  ```

### Patch Changes

- af5bb92d: The end of support for Node.js 14. Migration to pnpm 8.
- 10859924: Don't add `mocked-styled` classnames outside test env
- Updated dependencies [890b4aca]
- Updated dependencies [05ad266c]
- Updated dependencies [16c057df]
- Updated dependencies [af5bb92d]
  - @linaria/utils@4.5.0
  - @linaria/tags@4.5.0
  - @linaria/core@4.5.0

## 4.3.8

### Patch Changes

- 54ab61b2: Enhance @linaria/shaker strategy: better search in namespace imports, add support for side effect imports, fix file skipping.
- Updated dependencies [54ab61b2]
  - @linaria/tags@4.3.5
  - @linaria/utils@4.3.4
  - @linaria/core@4.2.10

## 4.3.7

### Patch Changes

- 1c3f309d: Fix tags usage validation (fixes #1224)
- 34029088: Usages of `styled` and `css` in Jest no longer trigger the "Using the … tag in runtime is not supported" exception.
- Updated dependencies [2e966f23]
- Updated dependencies [1c3f309d]
- Updated dependencies [dbe250b5]
- Updated dependencies [34029088]
  - @linaria/tags@4.3.4
  - @linaria/utils@4.3.3
  - @linaria/core@4.2.9

## 4.3.6

### Patch Changes

- a3ad617f: Fix "Invalid usage of `styled` tag" when it's not really invalid. Fixes #1214.
- Updated dependencies [a3ad617f]
  - @linaria/tags@4.3.3
  - @linaria/core@4.2.8

## 4.3.5

### Patch Changes

- Updated dependencies [f9df4ed8]
  - @linaria/utils@4.3.2
  - @linaria/core@4.2.7
  - @linaria/tags@4.3.2

## 4.3.4

### Patch Changes

- Updated dependencies [28f3f93d]
- Updated dependencies [71a5b351]
- Updated dependencies [61d49a39]
  - @linaria/tags@4.3.1
  - @linaria/utils@4.3.1
  - @linaria/core@4.2.6

## 4.3.3

### Patch Changes

- Updated dependencies [3ce985e0]
- Updated dependencies [d11174d0]
  - @linaria/tags@4.3.0
  - @linaria/utils@4.3.0
  - @linaria/core@4.2.5

## 4.3.2

### Patch Changes

- Updated dependencies [315f0366]
  - @linaria/utils@4.2.6
  - @linaria/core@4.2.4
  - @linaria/tags@4.2.2

## 4.3.1

### Patch Changes

- 922f20d6: Do not allow to wrap components without props.
- 5edde648: Upgrade Babel to support TypeScript 4.9. Fixes #1133.
- Updated dependencies [5edde648]
- Updated dependencies [b9e49b74]
  - @linaria/core@4.2.3
  - @linaria/tags@4.2.1
  - @linaria/utils@4.2.5

## 4.3.0

### Minor Changes

- 63f56d47: Do not filter properties if an unknown component is passed to `styled`. Fixes support of custom elements #968

### Patch Changes

- c26d4667: force interop check to fix @emotion/is-prop-valid esm import
- Updated dependencies [63f56d47]
- Updated dependencies [963508a2]
  - @linaria/tags@4.2.0
  - @linaria/utils@4.2.4
  - @linaria/core@4.2.2

## 4.2.1

### Patch Changes

- 6de22792: Upgrade @emotion/is-prop-valid to support ES modules
- Updated dependencies [cc2f87a8]
  - @linaria/utils@4.2.3
  - @linaria/core@4.2.1
  - @linaria/tags@4.1.5

## 4.2.0

### Minor Changes

- 1e88e95d: Support for ECMAScript modules. Fixes #904 and #1043.

### Patch Changes

- Updated dependencies [1e88e95d]
  - @linaria/core@4.2.0

## 4.1.5

### Patch Changes

- 87ffe61c: The new `variableNameSlug` option that allows to customize css variable names (closes #1053).
- Updated dependencies [8a8be242]
- Updated dependencies [8a8be242]
- Updated dependencies [08304e09]
- Updated dependencies [87ffe61c]
  - @linaria/utils@4.2.2
  - @linaria/core@4.1.4
  - @linaria/tags@4.1.4

## 4.1.4

### Patch Changes

- @linaria/core@4.1.3
- @linaria/tags@4.1.3

## 4.1.3

### Patch Changes

- c0bd271a: Sometimes Linaria can meet already processed code. In such a case, it shall ignore runtime versions of `styled` tags. Fixes #1037.
- Updated dependencies [c0bd271a]
  - @linaria/tags@4.1.2
  - @linaria/core@4.1.2

## 4.1.2

### Patch Changes

- @linaria/core@4.1.1
- @linaria/tags@4.1.1

## 4.1.1

### Patch Changes

- 2abc55b3: Fix 'Using the tag in runtime is not supported' in some enviroments (fixes #1021)

## 4.1.0

### Patch Changes

- @linaria/core@4.1.0
- @linaria/tags@4.1.0

## 4.0.0

### Major Changes

- bc0cbeea: A completely new async mode with native support for Vite, Rollup, esbuild and Webpack resolvers.

  BREAKING CHANGES: Despite the fact, that it should be fully compatible with 3.0 and 2.0 branches, the new version of styles evaluator can have some serious bugs which can make your project unbuildable (however, since there is no runtime, if the build is finished successfully, everything will continue work as it was on 2.0 and 3.0). If you face some problems please let us know and we will fix it as soon as possible.

### Patch Changes

- 8be5650d: The repo has been migrated to PNPM and Turborepo
- 609d79ba: Generic parameters of wrapped components had been missed in some cases.
- ea41d440: New package @linaria/tags that contains all abstract logic for tags processors.
- 9a50c1c1: Linaria now removes all unused css-related code from the runtime.
- 4cdf0315: Tagged template-specific logic has been moved from `BaseProcessor` to `TaggedTemplateProcessor`. `BaseProcessor` now can be used to define any type of expressions for zero-runtime transformations, such as `makeStyles` from `@griffel/react`.
- 12d35cb9: `processors` aliases have been lost during publishing. (fixes #984)
- 3111ca8d: beta.19 broke prop interploation in some enviroments. Fixed. (fix #981)
- 17c83e34: Aliases for environments without the support of `exports` in package.json.
- f0cddda4: Extends `BaseProcessor` to support tags other than tagged templates, such as `makeStyles` from `@griffel/react`.
- Updated dependencies [f0cddda4]
  - @linaria/core@4.0.0
  - @linaria/tags@4.0.0

## 3.0.0-beta.21

### Patch Changes

- 609d79ba: Generic parameters of wrapped components had been missed in some cases.
- 17c83e34: Aliases for environments without the support of `exports` in package.json.
- Updated dependencies [17c83e34]
  - @linaria/core@3.0.0-beta.21

## 3.0.0-beta.20

### Patch Changes

- 8be5650d: The repo has been migrated to PNPM and Turborepo
- beta.19 broke prop interploation in some enviroments. Fixed. (fix #981)
- Updated dependencies [8be5650d]
  - @linaria/core@3.0.0-beta.20

# [3.0.0-beta.19](https://github.com/callstack/linaria/compare/v3.0.0-beta.18...v3.0.0-beta.19) (2022-06-03)

### Bug Fixes

- **react:** support UpperCamelCase custom elements [#968](https://github.com/callstack/linaria/issues/968) ([#970](https://github.com/callstack/linaria/issues/970)) ([59800db](https://github.com/callstack/linaria/commit/59800dba540e09c0c43b1f0ec1d4b2c46d8a4672))

### Features

- **atomic:** add support for atomic using styled API ([#966](https://github.com/callstack/linaria/issues/966)) ([f59860b](https://github.com/callstack/linaria/commit/f59860b09c5f91b0423dbf188e5f8aaaef38a6b5))
- **babel:** api for custom tags ([#976](https://github.com/callstack/linaria/issues/976)) ([3285ccc](https://github.com/callstack/linaria/commit/3285ccc1d00449b78b3fc74087528cd38cbdd116))
- **babel:** new way for detecting tag imports ([#974](https://github.com/callstack/linaria/issues/974)) ([3305cfb](https://github.com/callstack/linaria/commit/3305cfb0c0f65abdacceeb7e6bad118c59f7d551))

# [3.0.0-beta.18](https://github.com/callstack/linaria/compare/v3.0.0-beta.17...v3.0.0-beta.18) (2022-04-01)

**Note:** Version bump only for package @linaria/react

# [3.0.0-beta.17](https://github.com/callstack/linaria/compare/v3.0.0-beta.16...v3.0.0-beta.17) (2021-12-27)

### Bug Fixes

- **react:** refactored types for styled function (fixes [#872](https://github.com/callstack/linaria/issues/872)) ([#887](https://github.com/callstack/linaria/issues/887)) ([7b8b129](https://github.com/callstack/linaria/commit/7b8b12937f9a0d1730d908e7cebad1684ccb03c3))

# [3.0.0-beta.15](https://github.com/callstack/linaria/compare/v3.0.0-beta.14...v3.0.0-beta.15) (2021-11-29)

### Bug Fixes

- **react:** fixed types for supporting class components (fixes [#730](https://github.com/callstack/linaria/issues/730)) ([#877](https://github.com/callstack/linaria/issues/877)) ([e637ecb](https://github.com/callstack/linaria/commit/e637ecb8946a8119cfbd039bfb65d42206e09c4e))

# [3.0.0-beta.14](https://github.com/callstack/linaria/compare/v3.0.0-beta.13...v3.0.0-beta.14) (2021-11-05)

### Bug Fixes

- **react:** refactor/rest op ([#860](https://github.com/callstack/linaria/issues/860)) ([da94704](https://github.com/callstack/linaria/commit/da94704df8ca74d94fe57682e2557274cf2d4cb0))
- **react:** unions in prop types are not resolved ([#844](https://github.com/callstack/linaria/issues/844)) ([62009e9](https://github.com/callstack/linaria/commit/62009e9184638fd8761f187c99e7ea434f364bee))

# [3.0.0-beta.13](https://github.com/callstack/linaria/compare/v3.0.0-beta.12...v3.0.0-beta.13) (2021-09-13)

### Bug Fixes

- **react:** fixes for `--exactOptionalPropertyTypes` TS flag ([#827](https://github.com/callstack/linaria/issues/827)) ([eed92b1](https://github.com/callstack/linaria/commit/eed92b19e3b779b656fb780307bbab8a08d14ba2))

# [3.0.0-beta.11](https://github.com/callstack/linaria/compare/v3.0.0-beta.10...v3.0.0-beta.11) (2021-08-08)

### Bug Fixes

- **styled:** remove unnecessary core-js polyfills (fixes [#799](https://github.com/callstack/linaria/issues/799)) ([#814](https://github.com/callstack/linaria/issues/814)) ([6c3070a](https://github.com/callstack/linaria/commit/6c3070a47715022eb761567b8795f6918784ae4c))

# [3.0.0-beta.7](https://github.com/callstack/linaria/compare/v3.0.0-beta.6...v3.0.0-beta.7) (2021-06-24)

**Note:** Version bump only for package @linaria/react

# [3.0.0-beta.4](https://github.com/callstack/linaria/compare/v3.0.0-beta.3...v3.0.0-beta.4) (2021-05-07)

**Note:** Version bump only for package @linaria/react

# [3.0.0-beta.3](https://github.com/callstack/linaria/compare/v3.0.0-beta.2...v3.0.0-beta.3) (2021-04-20)

### Bug Fixes

- **core,react:** make IE 11 compatible (fixes [#746](https://github.com/callstack/linaria/issues/746)) ([#750](https://github.com/callstack/linaria/issues/750)) ([922df95](https://github.com/callstack/linaria/commit/922df9576a430cdfe9b27aed5dc45c4f75917607))

# [3.0.0-beta.2](https://github.com/callstack/linaria/compare/v3.0.0-beta.1...v3.0.0-beta.2) (2021-04-11)

**Note:** Version bump only for package @linaria/react
