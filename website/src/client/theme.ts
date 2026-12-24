import { nextTheme, saveTheme } from './theme-core.js';

const root = document.documentElement;

// Where storage is blocked, reading `localStorage` throws as well, so it is
// read inside the call that saveTheme guards.
const storage = {
  setItem: (key: string, value: string) => localStorage.setItem(key, value),
};

document.querySelectorAll('[data-theme-switch]').forEach((button) => {
  button.addEventListener('click', () => {
    const theme = nextTheme(
      root.dataset.theme as 'light' | 'dark' | undefined,
      matchMedia('(prefers-color-scheme: dark)').matches
    );
    root.dataset.theme = theme;
    saveTheme(storage, theme);
  });
});
