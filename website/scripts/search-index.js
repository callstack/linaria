/** @typedef {import('../src/types').Doc} Doc */
/** @typedef {import('../src/types').SearchEntry} SearchEntry */

/**
 * What the search of the site looks through: one entry for every section, with
 * its whole text. The names people search for are deep in the long sections.
 *
 * @param {Pick<Doc, 'path' | 'title' | 'sections'>[]} docs
 * @returns {SearchEntry[]}
 */
export const buildSearchIndex = (docs) =>
  docs.flatMap(({ path, title, sections }) =>
    sections.map(({ id, heading, text }) => ({
      url: id === null ? path : `${path}#${id}`,
      page: title,
      heading,
      text,
    }))
  );
