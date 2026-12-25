/**
 * The menu of the docs. `label` replaces the title of the document in it,
 * `description` replaces the document's first paragraph.
 *
 * @type {{ title: string, docs: { file: string, label?: string, description?: string }[] }[]}
 */
export const DOC_GROUPS = [
  {
    title: 'Getting started',
    docs: [
      {
        file: 'GETTING_STARTED.md',
        // Its first paragraph is the "or" between two commands
        description:
          'Linaria can be used with any framework, with additional helpers for React.',
      },
      {
        file: 'BUNDLERS_INTEGRATION.md',
        label: 'Bundlers integration',
        description:
          'How to set up Linaria with webpack, esbuild, Rollup, Vite and Svelte.',
      },
      { file: 'BENEFITS.md', label: 'Why Linaria' },
    ],
  },
  {
    title: 'Styling',
    docs: [
      { file: 'BASICS.md' },
      { file: 'DYNAMIC_STYLES.md', label: 'Dynamic styles' },
      { file: 'THEMING.md' },
      { file: 'ATOMIC_CSS.md' },
      { file: 'CRITICAL_CSS.md', label: 'Critical CSS' },
    ],
  },
  {
    title: 'Tooling',
    docs: [
      {
        file: 'TYPESCRIPT.md',
        label: 'TypeScript',
        description:
          'The styled tag infers types automatically for HTML elements.',
      },
      {
        file: 'LINTING.md',
        description:
          'Linaria styles are linted with stylelint through @linaria/postcss-linaria, a custom syntax that lets stylelint read the CSS inside css and styled tags.',
      },
      { file: 'CLI.md' },
    ],
  },
  {
    title: 'Reference',
    docs: [
      {
        file: 'API.md',
        description:
          'Linaria exposes a core css tag alongside a small set of helpers.',
      },
      {
        file: 'CONFIGURATION.md',
        description:
          'Linaria uses WyW-in-JS under the hood and can be customized using a JavaScript, JSON or YAML file.',
      },
      { file: 'FEATURE_FLAGS.md', label: 'Feature flags' },
    ],
  },
  {
    title: 'More',
    docs: [
      {
        file: 'HOW_IT_WORKS.md',
        description:
          'The transform looks for css and styled tags in your code, extracts the CSS and returns it together with the transformed code.',
      },
      { file: 'MIGRATION_GUIDE.md', label: 'Migration guide' },
    ],
  },
];

/** @param {string} file a file of `docs/` */
export const docPath = (file) =>
  file === 'GETTING_STARTED.md'
    ? '/docs/'
    : `/docs/${file.replace(/\.md$/, '').toLowerCase().replaceAll('_', '-')}/`;
