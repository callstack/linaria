---
'@linaria/atomic': minor
'@linaria/core': minor
'@linaria/react': minor
'@linaria/stylelint': minor
---

Update WyW dependencies to 2.8.0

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
