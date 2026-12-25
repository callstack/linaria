// What both the build scripts and the components say about the site. No imports:
// a component must not bring Node modules with it.

export const SITE_ORIGIN = 'https://linaria.dev';
export const REPO_URL = 'https://github.com/callstack/linaria';

export const LANDING_TITLE = 'Linaria — zero-runtime CSS in JS';

/** The first paragraph of the landing page and its description. */
export const LANDING_DESCRIPTION =
  'Linaria extracts the styles you write next to your components into CSS files at build time. Values that change at runtime become CSS variables, so the browser never computes a style in JavaScript.';
