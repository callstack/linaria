# Change Log

## 8.5.3

### Patch Changes

- @linaria/postcss-linaria@8.5.3

## 8.5.2

### Patch Changes

- Updated dependencies [b8e66e0]
- Updated dependencies [d5ec420]
- Updated dependencies [e8f5d58]
  - @linaria/postcss-linaria@8.5.2

## 8.5.1

### Patch Changes

- Updated dependencies [da9a3e7]
  - @linaria/postcss-linaria@8.5.1

## 8.5.0

### Patch Changes

- @linaria/postcss-linaria@8.5.0

## 8.4.0

### Patch Changes

- @linaria/postcss-linaria@8.4.0

## 8.3.0

### Patch Changes

- Updated dependencies [7c9d19cd]
- Updated dependencies [9fc8b2de]
  - @linaria/postcss-linaria@8.3.0

## 8.2.0

### Patch Changes

- Updated dependencies [d3b131dc]
- Updated dependencies [c7b0360e]
- Updated dependencies [cc438354]
- Updated dependencies [ee377a44]
- Updated dependencies [832c1f88]
- Updated dependencies [f3871e64]
- Updated dependencies [d28a5a88]
  - @linaria/postcss-linaria@8.2.0

## 8.1.1

### Patch Changes

- @linaria/postcss-linaria@8.1.1

## 8.1.0

### Patch Changes

- Updated dependencies [45539fd0]
- Updated dependencies [b8877315]
  - @linaria/postcss-linaria@8.1.0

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
  - @linaria/postcss-linaria@8.0.0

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

- Updated dependencies [ab11ebb7]
- Updated dependencies [b04f025e]
  - @linaria/postcss-linaria@7.0.0

## 6.3.0

### Minor Changes

- 281ca4f5: The new version of wyw-in-js, with the support of a configurable code remover, can help prevent compilation errors and improve build time.

### Patch Changes

- Updated dependencies [281ca4f5]
  - @linaria/postcss-linaria@6.3.0

## 6.2.0

### Minor Changes

- a3dcee2e: Update wyw-in-js to 0.5.3

### Patch Changes

- Updated dependencies [a3dcee2e]
  - @linaria/postcss-linaria@6.2.0

## 6.1.0

### Minor Changes

- 8ba655d3: Bump wyw-in-js to 0.4.0. The full list of changes https://github.com/Anber/wyw-in-js/compare/%40wyw-in-js/transform%400.2.3...%40wyw-in-js/transform%400.4.0

### Patch Changes

- Updated dependencies [8ba655d3]
  - @linaria/postcss-linaria@6.1.0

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

- Updated dependencies [63392f9a]
- Updated dependencies [2ac94b99]
  - @linaria/postcss-linaria@6.0.0

## 5.0.0

### Major Changes

- 88e07613: Rewritten dependecny tree processing with support for wildcard re-exports.
- cb853e14: All processing stages were merged into one generators-based processor. It allows the implementation of more complex workflows to support features like dynamic imports and re-exports.

### Minor Changes

- 9cb4143d: Refactoring of the 1st stage of transformation. It opens the road to processing wildcard reexports.

### Patch Changes

- 2a1e24a0: Upgrade TypeScript to 5.2
- Updated dependencies [9cb4143d]
- Updated dependencies [88e07613]
- Updated dependencies [2a1e24a0]
- Updated dependencies [cb853e14]
  - @linaria/postcss-linaria@5.0.0

## 4.5.1

### Patch Changes

- Updated dependencies [e59bf809]
  - @linaria/postcss-linaria@4.5.1

## 4.5.0

### Patch Changes

- af5bb92d: The end of support for Node.js 14. Migration to pnpm 8.
- Updated dependencies [16c057df]
- Updated dependencies [af5bb92d]
  - @linaria/postcss-linaria@4.5.0

## 4.1.5

### Patch Changes

- e6420897: Update patch version so npm will pick up readme change
- Updated dependencies [5edde648]
- Updated dependencies [e6420897]
  - @linaria/postcss-linaria@4.1.5

## 4.1.4

### Patch Changes

- Updated dependencies [4c2efaa9]
  - @linaria/postcss-linaria@4.1.4

## 4.1.3

### Patch Changes

- ce36da42: Add stylelint v14 custom syntax support
- Updated dependencies [ce36da42]
  - @linaria/postcss-linaria@4.1.3
