// What the theme switch does, without the page around it.

/** The script in the head of index.html reads the same key. */
export const STORAGE_KEY = 'linaria-theme';

/**
 * @param {'light' | 'dark' | undefined} current the visitor's choice, if any
 * @param {boolean} systemDark
 * @returns {'light' | 'dark'}
 */
export const nextTheme = (current, systemDark) => {
  const shown = current ?? (systemDark ? 'dark' : 'light');
  return shown === 'dark' ? 'light' : 'dark';
};

/**
 * @param {'light' | 'dark' | undefined} current the visitor's choice, if any
 * @param {boolean} systemDark
 */
export const switchLabel = (current, systemDark) =>
  `Switch to the ${nextTheme(current, systemDark)} theme`;

/**
 * @param {Pick<Storage, 'setItem'>} storage
 * @param {string} theme
 */
export const saveTheme = (storage, theme) => {
  try {
    storage.setItem(STORAGE_KEY, theme);
  } catch {
    // The storage is blocked or full: the choice lasts until the page is left.
  }
};
