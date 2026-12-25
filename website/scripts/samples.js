// The demo of the landing page. The samples of src/landing/samples are compiled
// here with the Linaria of the workspace, so the page shows real output.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { asyncResolveFallback } from '@wyw-in-js/shared';
import { shaker, transform } from '@wyw-in-js/transform';

import { formatCss } from './format-css.js';
import { highlight } from './highlight.js';
import { DIST_DIR, WEBSITE_DIR } from './site.js';

/** @typedef {import('../src/types').Sample} Sample */
/**
 * @typedef {Pick<Sample, 'id' | 'sourceFile' | 'cssFile'> & {
 *   marks: { source: RegExp; css: RegExp; markup: RegExp };
 * }} SampleConfig
 */

// A sample is in the folder of its id, under the name that the page shows
const SAMPLES_DIR = join(WEBSITE_DIR, 'src', 'landing', 'samples');

const TITLE_COLOR_MARKS = {
  source: /var\(--title-color\)/,
  css: /var\(--title-color\)/,
  markup: /--title-color/,
};

/** @type {SampleConfig[]} */
const SAMPLES = [
  {
    id: 'styled',
    sourceFile: 'Title.tsx',
    cssFile: 'title.css',
    marks: {
      source: /\$\{[^}]+\}/,
      css: /var\(--[\w-]+\)/,
      markup: /--[\w-]+/,
    },
  },
  {
    id: 'css',
    sourceFile: 'title.ts',
    cssFile: 'title.css',
    marks: TITLE_COLOR_MARKS,
  },
  {
    id: 'atomic',
    sourceFile: 'title.ts',
    cssFile: 'atoms.css',
    marks: TITLE_COLOR_MARKS,
  },
];

/**
 * @param {string} filename
 * @param {string} source
 */
const compile = async (filename, source) => {
  const { cssText, rules } = await transform(
    {
      options: {
        filename,
        // The class names depend on the path from here
        root: WEBSITE_DIR,
        // Only a base for relative addresses: nothing is written there
        outputFilename: join(DIST_DIR, 'samples.css'),
        pluginOptions: {
          features: { happyDOM: false },
          rules: [{ test: () => true, action: shaker }],
        },
      },
    },
    source,
    asyncResolveFallback
  );
  if (!cssText || !rules) {
    throw new Error(`No CSS came out of ${filename}`);
  }
  return { cssText, rules };
};

/**
 * @param {SampleConfig} config
 * @returns {Promise<Sample>}
 */
const compileSample = async ({ id, sourceFile, cssFile, marks }) => {
  const filename = join(SAMPLES_DIR, id, sourceFile);
  const source = (await readFile(filename, 'utf8')).replaceAll('\r\n', '\n');
  const { cssText, rules } = await compile(filename, source);

  const css = formatCss(cssText);
  // A key is a selector, and for an atom its whole rule. The selector of an atom
  // may repeat its class.
  const classes = Object.keys(rules).flatMap(
    (rule) => /\.([\w-]+)/.exec(rule)?.[1] ?? []
  );
  const property = /var\((--[\w-]+)\)/.exec(css)?.[1];
  if (property === undefined) {
    throw new Error(`The CSS of ${filename} reads no custom property`);
  }
  const markup = `<h1 class="${classes.join(
    ' '
  )}"\n    style="${property}: #b24592">`;

  return {
    id,
    sourceFile,
    cssFile,
    css,
    markup,
    classes,
    sourceHtml: highlight(
      source.trim(),
      sourceFile.split('.').pop(),
      marks.source
    ),
    cssHtml: highlight(css, 'css', marks.css),
    markupHtml: highlight(markup, 'html', marks.markup),
  };
};

/** @returns {Promise<Sample[]>} */
export const compileSamples = () => Promise.all(SAMPLES.map(compileSample));
