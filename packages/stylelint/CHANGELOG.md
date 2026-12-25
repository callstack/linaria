# Change Log

## 8.5.3

## 8.5.2

## 8.5.1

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

## 8.4.0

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

## 8.2.0

### Minor Changes

- dcc996a4: Update WyW dependencies to 2.4.0.

## 8.1.1

## 8.1.0

### Minor Changes

- 63840d6b: Update WyW dependencies to 2.1.5.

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

## 7.0.0

### Major Changes

- ab11ebb7: BREAKING: bump `@wyw-in-js/*` dependencies to `^1.0.0` (stable).

  This release updates Linaria's build-time evaluation engine (WyW). See https://wyw-in-js.dev/stability for practical guidance and common pitfalls.

  Notes:

  - Linaria 7 requires Node.js 20+ (aligned with WyW 1.x).
  - If you import JSON from code that is evaluated by WyW, add `.json` to `extensions` and ensure `.json` is ignored by evaluation rules (so it's parsed as JSON, not by Babel).
  - Rollup users: WyW 1.x serializes `transform()` by default (`serializeTransform: true`). If you hit Rollup "Unexpected early exit" (unresolved plugin promises / deadlock during resolve), set `serializeTransform: false` (see `examples/rollup/rollup.config.mjs`).
  - WyW 1.x promotes fully-statically-evaluatable modules to `only: ['*']` and can re-evaluate modules when cached exports are incomplete (cached export values might not be reused).

## 6.3.0

### Minor Changes

- 281ca4f5: The new version of wyw-in-js, with the support of a configurable code remover, can help prevent compilation errors and improve build time.

## 6.2.0

### Minor Changes

- a3dcee2e: Update wyw-in-js to 0.5.3

## 6.1.0

### Minor Changes

- 8ba655d3: Bump wyw-in-js to 0.4.0. The full list of changes https://github.com/Anber/wyw-in-js/compare/%40wyw-in-js/transform%400.2.3...%40wyw-in-js/transform%400.4.0

### Patch Changes

- 8d4ebd33: chore: bump @wyw-in-js/\* packages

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

## 5.0.4

### Patch Changes

- Updated dependencies [e25e91ff]
  - @linaria/babel-preset@5.0.4

## 5.0.3

### Patch Changes

- Updated dependencies [5f216d3b]
- Updated dependencies [4992c14d]
- Updated dependencies [70000ec8]
- Updated dependencies [15fa87a5]
- Updated dependencies [5a32f4fd]
- Updated dependencies [727dc2bd]
- Updated dependencies [25ba1344]
- Updated dependencies [5a32f4fd]
- Updated dependencies [5f216d3b]
  - @linaria/babel-preset@5.0.3
  - @linaria/utils@5.0.2

## 5.0.2

### Patch Changes

- Updated dependencies [38796a57]
  - @linaria/babel-preset@5.0.2

## 5.0.1

### Patch Changes

- Updated dependencies [6fb6eb69]
- Updated dependencies [6fb6eb69]
  - @linaria/babel-preset@5.0.1
  - @linaria/utils@5.0.1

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
- Updated dependencies [715dc93c]
- Updated dependencies [b3ef8c1f]
- Updated dependencies [144995f0]
- Updated dependencies [f8b9bff5]
- Updated dependencies [63902332]
- Updated dependencies [8a5d734b]
- Updated dependencies [aa100453]
- Updated dependencies [ea1444f6]
- Updated dependencies [9bb782d0]
- Updated dependencies [2a1e24a0]
- Updated dependencies [16320d71]
- Updated dependencies [cb853e14]
- Updated dependencies [e042f96d]
  - @linaria/babel-preset@5.0.0
  - @linaria/utils@5.0.0

## 4.5.4

### Patch Changes

- Updated dependencies [10bcd241]
  - @linaria/babel-preset@4.5.4
  - @linaria/utils@4.5.3

## 4.5.3

### Patch Changes

- 79557248: Nothing has changed. Just moved some utils and types from babel to utils package.
- Updated dependencies [79557248]
- Updated dependencies [b191f543]
- Updated dependencies [e59bf809]
- Updated dependencies [520ba8da]
- Updated dependencies [ae3727f9]
- Updated dependencies [dca076ef]
  - @linaria/babel-preset@4.5.3
  - @linaria/utils@4.5.2

## 4.5.2

### Patch Changes

- Updated dependencies [85e74df6]
- Updated dependencies [1bf5c5b8]
  - @linaria/utils@4.5.1
  - @linaria/babel-preset@4.5.2

## 4.5.1

### Patch Changes

- Updated dependencies [ceca1611]
- Updated dependencies [13258306]
  - @linaria/babel-preset@4.5.1

## 4.5.0

### Patch Changes

- af5bb92d: The end of support for Node.js 14. Migration to pnpm 8.
- Updated dependencies [890b4aca]
- Updated dependencies [418e40af]
- Updated dependencies [05ad266c]
- Updated dependencies [16c057df]
- Updated dependencies [af5bb92d]
  - @linaria/utils@4.5.0
  - @linaria/babel-preset@4.5.0

## 4.1.17

### Patch Changes

- Updated dependencies [821a6819]
- Updated dependencies [54ab61b2]
  - @linaria/babel-preset@4.4.5
  - @linaria/utils@4.3.4

## 4.1.16

### Patch Changes

- Updated dependencies [1c3f309d]
- Updated dependencies [dbe250b5]
- Updated dependencies [a62e7ba6]
  - @linaria/babel-preset@4.4.4
  - @linaria/utils@4.3.3

## 4.1.15

### Patch Changes

- @linaria/babel-preset@4.4.3

## 4.1.14

### Patch Changes

- Updated dependencies [f9df4ed8]
  - @linaria/babel-preset@4.4.2
  - @linaria/utils@4.3.2

## 4.1.13

### Patch Changes

- Updated dependencies [917db446]
- Updated dependencies [57c0dc4f]
  - @linaria/babel-preset@4.4.1

## 4.1.12

### Patch Changes

- Updated dependencies [9cf41fae]
- Updated dependencies [860b8d21]
- Updated dependencies [af783273]
- Updated dependencies [28f3f93d]
- Updated dependencies [1d4d6833]
- Updated dependencies [71a5b351]
- Updated dependencies [2d3a741f]
- Updated dependencies [61d49a39]
  - @linaria/babel-preset@4.4.0
  - @linaria/utils@4.3.1

## 4.1.11

### Patch Changes

- Updated dependencies [3ce985e0]
- Updated dependencies [d11174d0]
  - @linaria/babel-preset@4.3.3
  - @linaria/utils@4.3.0

## 4.1.10

### Patch Changes

- Updated dependencies [315f0366]
  - @linaria/utils@4.2.6
  - @linaria/babel-preset@4.3.2

## 4.1.9

### Patch Changes

- e6420897: Update patch version so npm will pick up readme change
- Updated dependencies [5edde648]
- Updated dependencies [b9e49b74]
  - @linaria/babel-preset@4.3.1
  - @linaria/utils@4.2.5

## 4.1.8

### Patch Changes

- Updated dependencies [63f56d47]
- Updated dependencies [963508a2]
  - @linaria/babel-preset@4.3.0
  - @linaria/utils@4.2.4

## 4.1.7

### Patch Changes

- Updated dependencies [cc2f87a8]
  - @linaria/babel-preset@4.2.4
  - @linaria/utils@4.2.3

## 4.1.6

### Patch Changes

- Updated dependencies [9111b4ea]
  - @linaria/babel-preset@4.2.3

## 4.1.5

### Patch Changes

- Updated dependencies [8a8be242]
- Updated dependencies [8a8be242]
- Updated dependencies [c2092f61]
- Updated dependencies [08304e09]
- Updated dependencies [87ffe61c]
  - @linaria/utils@4.2.2
  - @linaria/babel-preset@4.2.2

## 4.1.4

### Patch Changes

- Updated dependencies [24b4a4bd]
  - @linaria/babel-preset@4.2.1
  - @linaria/utils@4.2.1

## 4.1.3

### Patch Changes

- Updated dependencies [8590e134]
- Updated dependencies [f7351b09]
- Updated dependencies [c0bd271a]
- Updated dependencies [8f90fa75]
- Updated dependencies [a5169f16]
- Updated dependencies [ac0991a6]
  - @linaria/babel-preset@4.2.0
  - @linaria/utils@4.2.0

## 4.1.2

### Patch Changes

- Updated dependencies [3c593aa8]
- Updated dependencies [50bc0c79]
  - @linaria/babel-preset@4.1.2
  - @linaria/utils@4.1.1

## 4.1.1

### Patch Changes

- Updated dependencies [21ba7a44]
- Updated dependencies [21ba7a44]
- Updated dependencies [21ba7a44]
- Updated dependencies [2abc55b3]
- Updated dependencies [21ba7a44]
  - @linaria/babel-preset@4.1.1

## 4.1.0

### Patch Changes

- Updated dependencies [92f6d871]
  - @linaria/babel-preset@4.1.0
  - @linaria/utils@4.1.0

## 4.0.0

### Major Changes

- bc0cbeea: A completely new async mode with native support for Vite, Rollup, esbuild and Webpack resolvers.

  BREAKING CHANGES: Despite the fact, that it should be fully compatible with 3.0 and 2.0 branches, the new version of styles evaluator can have some serious bugs which can make your project unbuildable (however, since there is no runtime, if the build is finished successfully, everything will continue work as it was on 2.0 and 3.0). If you face some problems please let us know and we will fix it as soon as possible.

### Patch Changes

- 8be5650d: The repo has been migrated to PNPM and Turborepo
- ea41d440: New package @linaria/tags that contains all abstract logic for tags processors.
- Updated dependencies [f0cddda4]
  - @linaria/babel-preset@4.0.0
  - @linaria/utils@4.0.0

## 3.0.0-beta.21

### Patch Changes

- Updated dependencies [17c83e34]
  - @linaria/babel-preset@3.0.0-beta.21

## 3.0.0-beta.20

### Patch Changes

- 8be5650d: The repo has been migrated to PNPM and Turborepo
- Updated dependencies [8be5650d]
  - @linaria/babel-preset@3.0.0-beta.20

# [3.0.0-beta.19](https://github.com/callstack/linaria/compare/v3.0.0-beta.18...v3.0.0-beta.19) (2022-06-03)

### Bug Fixes

- **stylelint:** remove console.log from stylelint preprocessor ([#969](https://github.com/callstack/linaria/issues/969)) ([1ae913b](https://github.com/callstack/linaria/commit/1ae913b0e6091e95c8d9ee42d98bfbe78260d65d))

### Features

- **babel:** api for custom tags ([#976](https://github.com/callstack/linaria/issues/976)) ([3285ccc](https://github.com/callstack/linaria/commit/3285ccc1d00449b78b3fc74087528cd38cbdd116))
- **babel:** new way for detecting tag imports ([#974](https://github.com/callstack/linaria/issues/974)) ([3305cfb](https://github.com/callstack/linaria/commit/3305cfb0c0f65abdacceeb7e6bad118c59f7d551))

# [3.0.0-beta.18](https://github.com/callstack/linaria/compare/v3.0.0-beta.17...v3.0.0-beta.18) (2022-04-01)

**Note:** Version bump only for package @linaria/stylelint

# [3.0.0-beta.17](https://github.com/callstack/linaria/compare/v3.0.0-beta.16...v3.0.0-beta.17) (2021-12-27)

### Bug Fixes

- **react:** refactored types for styled function (fixes [#872](https://github.com/callstack/linaria/issues/872)) ([#887](https://github.com/callstack/linaria/issues/887)) ([7b8b129](https://github.com/callstack/linaria/commit/7b8b12937f9a0d1730d908e7cebad1684ccb03c3))

# [3.0.0-beta.15](https://github.com/callstack/linaria/compare/v3.0.0-beta.14...v3.0.0-beta.15) (2021-11-29)

### Bug Fixes

- **stylelint:** fix indentation errors (fixes [#693](https://github.com/callstack/linaria/issues/693)) ([#876](https://github.com/callstack/linaria/issues/876)) ([7f9f24f](https://github.com/callstack/linaria/commit/7f9f24f25018e45081efd2da98e70ebed0564da6))

# [3.0.0-beta.14](https://github.com/callstack/linaria/compare/v3.0.0-beta.13...v3.0.0-beta.14) (2021-11-05)

**Note:** Version bump only for package @linaria/stylelint

# [3.0.0-beta.13](https://github.com/callstack/linaria/compare/v3.0.0-beta.12...v3.0.0-beta.13) (2021-09-13)

**Note:** Version bump only for package @linaria/stylelint

# [3.0.0-beta.12](https://github.com/callstack/linaria/compare/v3.0.0-beta.11...v3.0.0-beta.12) (2021-08-31)

**Note:** Version bump only for package @linaria/stylelint

# [3.0.0-beta.7](https://github.com/callstack/linaria/compare/v3.0.0-beta.6...v3.0.0-beta.7) (2021-06-24)

**Note:** Version bump only for package @linaria/stylelint

# [3.0.0-beta.5](https://github.com/callstack/linaria/compare/v3.0.0-beta.4...v3.0.0-beta.5) (2021-05-31)

**Note:** Version bump only for package @linaria/stylelint

# [3.0.0-beta.4](https://github.com/callstack/linaria/compare/v3.0.0-beta.3...v3.0.0-beta.4) (2021-05-07)

**Note:** Version bump only for package @linaria/stylelint

# [3.0.0-beta.3](https://github.com/callstack/linaria/compare/v3.0.0-beta.2...v3.0.0-beta.3) (2021-04-20)

**Note:** Version bump only for package @linaria/stylelint

# [3.0.0-beta.2](https://github.com/callstack/linaria/compare/v3.0.0-beta.1...v3.0.0-beta.2) (2021-04-11)

**Note:** Version bump only for package @linaria/stylelint
