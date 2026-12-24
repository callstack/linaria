import assert from 'node:assert/strict';
import { test } from 'node:test';

import { nextTheme, saveTheme } from '../../src/client/theme-core.js';
import { dark, light } from '../../src/theme/palette.js';

/**
 * The relative luminance of a `#rrggbb` colour, by WCAG 2.
 * @param {string} hex
 */
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/**
 * @param {string} text
 * @param {string} ground
 */
const contrast = (text, ground) => {
  const [low, high] = [luminance(text), luminance(ground)].sort(
    (a, b) => a - b
  );
  return (high + 0.05) / (low + 0.05);
};

test('the switch goes to the other theme', () => {
  assert.equal(nextTheme(undefined, true), 'light');
  assert.equal(nextTheme(undefined, false), 'dark');
  assert.equal(nextTheme('dark', false), 'light');
  assert.equal(nextTheme('light', true), 'dark');
});

test('a blocked storage does not break the switch', () => {
  assert.doesNotThrow(() =>
    saveTheme(
      {
        setItem() {
          throw new Error('denied');
        },
      },
      'dark'
    )
  );
});

test('text keeps a contrast of 4.5 in both themes', () => {
  for (const theme of [light, dark]) {
    for (const text of ['ink', 'soft', 'muted', 'accent']) {
      for (const ground of ['paper', 'sheet']) {
        assert.ok(
          contrast(theme[text], theme[ground]) >= 4.5,
          `${text} on ${ground}`
        );
      }
    }
    for (const text of ['ink', 'soft']) {
      assert.ok(contrast(theme[text], theme.panel) >= 4.5, `${text} on panel`);
    }
  }
});
