import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { lexer } from 'marked';

import { DOC_GROUPS, docPath } from './docs-manifest.js';
import { resolveImage, resolveLink } from './links.js';
import { renderMarkdown, textOf } from './markdown.js';
import { DOCS_DIR, REPO_ROOT } from './site.js';

/** @typedef {import('../src/types').Doc} Doc */

const DESCRIPTION_LENGTH = 160;
/** How much of raw HTML a problem quotes, at most. */
const QUOTE_LENGTH = 60;

/**
 * @param {string} docsDir
 * @returns {import('./links.js').LinkIndex}
 */
const createIndex = (docsDir) => {
  /** @type {Map<string, string[]>} */
  const idsByFile = new Map();
  return {
    ids: (file) => {
      const path = join(docsDir, file);
      if (!existsSync(path)) {
        return []; // loadDocs lists the missing document itself
      }
      let ids = idsByFile.get(file);
      if (!ids) {
        const { titleId, headings } = renderMarkdown(
          readFileSync(path, 'utf8')
        );
        ids = [titleId, ...headings.map(({ id }) => id)];
        idsByFile.set(file, ids);
      }
      return ids;
    },
    exists: (repoPath) => existsSync(join(REPO_ROOT, repoPath)),
    isDirectory: (repoPath) =>
      statSync(join(REPO_ROOT, repoPath)).isDirectory(),
  };
};

/** @param {string} html */
const quote = (html) => {
  const line = html.replace(/\s+/g, ' ');
  return line.length > QUOTE_LENGTH ? `${line.slice(0, QUOTE_LENGTH)}…` : line;
};

/**
 * The first paragraph as plain text, cut between words.
 *
 * @param {string} source
 */
const describe = (source) => {
  const paragraph = lexer(source).find(({ type }) => type === 'paragraph');
  const text = textOf(paragraph ? [paragraph] : []);
  if (text.length <= DESCRIPTION_LENGTH) {
    return text;
  }
  const start = text.slice(0, DESCRIPTION_LENGTH - 1);
  return `${start.slice(0, start.lastIndexOf(' '))}…`;
};

/**
 * The documents of `docs/` in the order of the manifest. Throws one error
 * with everything that is wrong with them.
 *
 * @param {string} [docsDir] another folder, for the tests
 * @returns {Promise<Doc[]>}
 */
export const loadDocs = async (docsDir = DOCS_DIR) => {
  /** @type {string[]} */
  const problems = [];
  const index = createIndex(docsDir);
  const entries = DOC_GROUPS.flatMap(({ title, docs }) =>
    docs.map((doc) => ({ ...doc, group: title }))
  );
  const listed = new Set(entries.map(({ file }) => file));
  const files = new Set(
    readdirSync(docsDir).filter((file) => file.endsWith('.md'))
  );

  for (const file of files) {
    if (!listed.has(file)) {
      problems.push(`${file}: it is not in website/scripts/docs-manifest.js`);
    }
  }

  const docs = entries.flatMap(({ file, group, label, description }) => {
    if (!files.has(file)) {
      problems.push(
        `${file}: it is in website/scripts/docs-manifest.js but not in docs/`
      );
      return [];
    }
    const source = readFileSync(join(docsDir, file), 'utf8');
    /**
     * @param {string} href
     * @param {ReturnType<typeof resolveLink>} result
     */
    const hrefOf = (href, result) => {
      if ('error' in result) {
        problems.push(`${file}: ${href}: ${result.error}`);
        return href;
      }
      return result.href;
    };
    const rendered = renderMarkdown(source, {
      resolveLink: (href) => hrefOf(href, resolveLink(href, file, index)),
      resolveImage: (href) => hrefOf(href, resolveImage(href, index)),
      onRawHtml: (html) => {
        problems.push(
          `${file}: ${quote(
            html
          )}: raw HTML is not supported by the site; write it in Markdown`
        );
      },
    });
    if (rendered.title === '') {
      problems.push(`${file}: it has no title: begin it with a heading`);
    }
    return {
      ...rendered,
      file,
      path: docPath(file),
      group,
      label: label ?? rendered.title,
      description: description ?? describe(source),
    };
  });

  if (problems.length > 0) {
    throw new Error(`docs/ has problems:\n${problems.join('\n')}`);
  }

  /** @param {{ path: string, label: string } | undefined} doc */
  const linkTo = (doc) => (doc ? { path: doc.path, label: doc.label } : null);
  return docs.map((doc, i) => ({
    ...doc,
    prev: linkTo(docs[i - 1]),
    next: linkTo(docs[i + 1]),
  }));
};
