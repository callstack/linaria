import { posix } from 'node:path';

import { DOC_GROUPS, docPath } from './docs-manifest.js';
import { REPO_URL } from './site.js';

/**
 * What the links are checked against. Paths have forward slashes.
 *
 * @typedef {object} LinkIndex
 * @property {(file: string) => string[]} ids the heading ids of a Markdown file; the path is relative to `docs/`
 * @property {(repoPath: string) => boolean} exists
 * @property {(repoPath: string) => boolean} isDirectory
 */

const PAGES = new Map(
  DOC_GROUPS.flatMap(({ docs }) =>
    docs.map(({ file }) => [`docs/${file}`, docPath(file)])
  )
);

/**
 * Turns a link of a document, written for GitHub, into a link of the site.
 *
 * @param {string} href
 * @param {string} fromFile the file of `docs/` the link is in
 * @param {LinkIndex} index
 * @returns {{ href: string } | { error: string }}
 */
export const resolveLink = (href, fromFile, index) => {
  if (/^(https?:\/\/|mailto:)/i.test(href)) {
    return { href };
  }
  if (href === '') {
    return { error: 'the link is empty' };
  }

  const hashAt = href.indexOf('#');
  const path = hashAt < 0 ? href : href.slice(0, hashAt);
  const repoPath = path.startsWith('/')
    ? posix.normalize(path.slice(1))
    : posix.join('docs', path || fromFile);
  const page = PAGES.get(repoPath);

  if (!page && (repoPath.startsWith('..') || !index.exists(repoPath))) {
    return { error: `there is no ${repoPath} in the repository` };
  }
  const isDirectory = !page && index.isDirectory(repoPath);
  const target =
    page ?? `${REPO_URL}/${isDirectory ? 'tree' : 'blob'}/master/${repoPath}`;
  if (hashAt < 0) {
    return { href: target };
  }

  const anchor = href.slice(hashAt + 1);
  const ids = isDirectory ? [] : index.ids(posix.relative('docs', repoPath));
  const id = ids.find((item) => item.toLowerCase() === anchor.toLowerCase());
  if (!id) {
    return { error: `there is no heading "${anchor}" in ${repoPath}` };
  }
  return { href: path === '' ? `#${id}` : `${target}#${id}` };
};
