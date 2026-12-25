import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  nextTheme,
  saveTheme,
  switchLabel,
} from '../../src/client/theme-core.js';
import { ORNAMENT_OPACITY, dark, light } from '../../src/theme/palette.js';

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

/**
 * An `rgba()` colour laid over a `#rrggbb` ground.
 * @param {string} rgba
 * @param {string} ground
 */
const composite = (rgba, ground) => {
  const [r, g, b, alpha] = (rgba.match(/[\d.]+/g) ?? []).map(Number);
  const channels = [r, g, b].map((channel, i) => {
    const under = parseInt(ground.slice(1 + i * 2, 3 + i * 2), 16);
    return Math.round(channel * alpha + under * (1 - alpha));
  });
  return `#${channels.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
};

test('the switch goes to the other theme', () => {
  assert.equal(nextTheme(undefined, true), 'light');
  assert.equal(nextTheme(undefined, false), 'dark');
  assert.equal(nextTheme('dark', false), 'light');
  assert.equal(nextTheme('light', true), 'dark');
});

test('the label of the switch says what a click will do', () => {
  assert.equal(switchLabel(undefined, true), 'Switch to the light theme');
  assert.equal(switchLabel(undefined, false), 'Switch to the dark theme');
  assert.equal(switchLabel('dark', false), 'Switch to the light theme');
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

test('the text of the landing page keeps a contrast of 4.5', () => {
  for (const theme of [light, dark]) {
    // The first button, and the same under the pointer
    assert.ok(contrast(theme.paper, theme.ink) >= 4.5, 'paper on ink');
    assert.ok(contrast(theme.paper, theme.soft) >= 4.5, 'paper on soft');

    // The labels between the panes lie on the ornament: a pale accent
    const [r, g, b] = [1, 3, 5].map((start) =>
      parseInt(theme.accent.slice(start, start + 2), 16)
    );
    const ornament = composite(
      `rgba(${r}, ${g}, ${b}, ${ORNAMENT_OPACITY})`,
      theme.paper
    );
    assert.ok(contrast(theme.soft, ornament) >= 4.5, 'soft on the ornament');
  }
});

test('code keeps a contrast of 4.5 on the ground of its block', () => {
  for (const theme of [light, dark]) {
    for (const text of [
      'leaf',
      'codeKeyword',
      'codeString',
      'codeProperty',
      'codeType',
      'codeComment',
      'codeInserted',
      'codeDeleted',
      'codeChanged',
    ]) {
      assert.ok(theme[text], text);
      assert.ok(contrast(theme[text], theme.sheet) >= 4.5, `${text} on sheet`);
    }
    const travel = composite(theme.travelBg, theme.sheet);
    assert.ok(contrast(theme.travelText, travel) >= 4.5, 'travelText');
  }
});
