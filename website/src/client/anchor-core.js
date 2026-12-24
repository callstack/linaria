/**
 * The id that the hash of an address means: the same one, or else the one that
 * differs only in case.
 *
 * @param {string} hash
 * @param {string[]} ids
 * @returns {string | null}
 */
export const matchAnchor = (hash, ids) => {
  let wanted;
  try {
    wanted = decodeURIComponent(hash.slice(1));
  } catch {
    return null; // a broken escape
  }
  if (wanted === '') {
    return null;
  }
  if (ids.includes(wanted)) {
    return wanted;
  }
  const lower = wanted.toLowerCase();
  return ids.find((id) => id.toLowerCase() === lower) ?? null;
};
