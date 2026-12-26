---
'@linaria/atomic': minor
'@linaria/core': minor
'@linaria/react': minor
'@linaria/stylelint': minor
---

Update WyW dependencies to 2.9.0

The `@wyw-in-js/*` dependencies move from 2.8.0 to 2.9.0. Linaria styles are compiled by the WyW integration of your bundler, and each integration depends on an exact version of `@wyw-in-js/transform`, so update `@wyw-in-js/vite`, `@wyw-in-js/webpack-loader` or the integration you use to 2.9.0 as well: the build runs the transform that the integration installs.

Changes from WyW 2.8.1 and 2.9.0 that reach Linaria builds:

- The parts of a selector with `:global()` that the CSS preprocessor dropped are kept: in a rule for `.component`, `:global(.dark) & {}` gave `.dark` and now gives `.dark .component`. See below for what this changes in existing code.
- A `.js` file with JSX that failed with an error such as `Unexpected token`, for example on JSX returned by a `list.map()` callback inside `{}`, now builds.
- A module that exports a name itself and also has an `export *` from a barrel that brings the same name no longer fails with `Duplicated export`: its own export wins. The same error is gone for two `export *` whose barrels bring the same name.
- Files evaluated at build time that import each other in a cycle no longer make the build hang, run out of memory or fail with `RangeError: Invalid array length`.
- `import type X from '…'` and `import type * as X from '…'` are type-only for the dependencies of a template, so a template that reads a local value of the same name gets the local value.
- Several cases of stale CSS in watch mode and dev servers are fixed: repeated edits of a dependency imported through another module, an edit of a file imported through a shared module such as a barrel, and an edited file that a new module is the first to import. Some edits behind re-exports are not covered, for example when the edited file is itself a barrel that now defines the value.
- With `@wyw-in-js/vite`, HMR refreshes the CSS of a module whose dependency resolves to an id with a `?query` or a `#hash`, and `overrideContext` from a WyW config file is applied; before, Vite never called it.
- With `@wyw-in-js/webpack-loader`, modules restored from the persistent cache of webpack are rebuilt when the WyW config file in use changes, or when a config file appears that the search finds before it.

Three changes can alter the CSS of existing code or fail a build that passed.

The first is `:global()` in styles written with `css` from `@linaria/core` and `styled` from `@linaria/react`; it does not change the styles of `@linaria/atomic`. In a `:global() { … }` block for global styles, rules such as `body {}` or `a { &:hover {} }` stay the same, but a nested key with text in front of `&` changes: `:global() { a { .dark & {} } }` gave `a`, now `.dark a`. For `:global()` with a selector, in a rule for `.component`:

- Most changed rules get narrower and more specific: `:global(.chip) { &:hover {} }` gave `.chip`, now `.chip:hover`; `&:global(.on) {}` gave `.on`, now `.on.component`. If a page relied on the wider rule, write that selector: `:global(.dark) {}`.
- Some rules that had no effect now apply: `&:not(:global(.dark)) {}` printed nothing, now `.component:not(.dark)`.
- Some rules reach other elements, because `&` below `:global(.a)` is that selector: `:global(.a) { top: 0; & :global(.b) {} }` gave `.a .component`, now `.a .b`, also outside the component.
- Some invalid selectors passed because the invalid part was dropped. Lightning CSS refuses them now, and Vite 8 minifies CSS with it by default, so its production build fails: `:global(.tab::before) { .icon {} }` gave `.tab::before`, now `.tab::before .icon`. A key with `:global(…)` nested below `> &`, such as `> & { &:not(:global(.a)) {} }`, can fail the same way.

Text before the first `:global(…)` is still dropped unless it ends with `&`: `&:hover :global(.tooltip) {}` gives `.tooltip` for the whole page.

The second is `overrideContext` under Vite: a project that defines it in a WyW config file may get different CSS now that it is called. The third is a template that reads a local value which shares its name with a default or namespace `import type`: it got the value exported by the imported module, and now gets the local one.

WyW 2.9.0 also exports an experimental `getWywConfigDependencies` for bundler integrations; Linaria does not use it.
