import { nextTheme, saveTheme, switchLabel } from './theme-core.js';

const root = document.documentElement;
const systemDark = matchMedia('(prefers-color-scheme: dark)');
const choice = () => root.dataset.theme as 'light' | 'dark' | undefined;

// Where storage is blocked, reading `localStorage` throws as well, so it is
// read inside the call that saveTheme guards.
const storage = {
  setItem: (key: string, value: string) => localStorage.setItem(key, value),
};

document.querySelectorAll('[data-theme-switch]').forEach((button) => {
  // In the HTML the label is general: the build does not know the theme
  const setLabel = () => {
    button.setAttribute(
      'aria-label',
      switchLabel(choice(), systemDark.matches)
    );
  };
  setLabel();
  systemDark.addEventListener('change', setLabel);

  button.addEventListener('click', () => {
    const theme = nextTheme(choice(), systemDark.matches);
    root.dataset.theme = theme;
    saveTheme(storage, theme);
    setLabel();
  });
});
