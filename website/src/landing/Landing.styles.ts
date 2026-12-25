import { css } from '@linaria/core';

import { NARROW } from '../theme/breakpoints';
import { ORNAMENT_OPACITY } from '../theme/palette.js';

/**
 * Cuts the ornament at the edge of the window. Not with `hidden`: the browser
 * would still scroll the band sideways to bring a clicked or focused tab in view.
 */
export const band = css`
  overflow: clip;
  position: relative;
`;

/**
 * It darkens the ground, so only `ink` and `soft` may lie on it. On a narrow
 * page the accent and the muted text of the hero would.
 */
export const ornament = css`
  color: var(--accent);
  opacity: ${ORNAMENT_OPACITY};
  pointer-events: none;
  position: absolute;
  right: -150px;
  top: 71px;
  width: 600px;

  @media ${NARROW} {
    display: none;
  }

  svg {
    display: block;
  }
`;

export const hero = css`
  align-items: start;
  display: grid;
  gap: 76px;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  padding: 78px 0 104px;
  position: relative;

  @media ${NARROW} {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const eyebrow = css`
  align-items: center;
  color: var(--muted);
  display: flex;
  font: 500 12px var(--mono);
  gap: 12px;
  letter-spacing: 0.14em;
  margin-bottom: 28px;
  text-transform: uppercase;

  &::before {
    background: var(--accent);
    content: '';
    height: 1px;
    width: 28px;
  }
`;

export const headline = css`
  font-family: var(--display);
  font-size: clamp(44px, 6.3vw, 80px);
  font-weight: 400;
  letter-spacing: -0.022em;
  line-height: 1.02;
  /* Newsreader sits high in its line */
  margin-bottom: calc(30px - 0.11em);
  padding-top: 0.11em;

  em {
    color: var(--accent);
  }
`;

export const lead = css`
  color: var(--soft);
  font-size: 19px;
  margin-bottom: 36px;
  max-width: 30em;
`;

export const actions = css`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  font-size: 15px;
  font-weight: 600;
  gap: 14px 26px;
`;

export const primary = css`
  background: var(--ink);
  border-radius: 2px;
  color: var(--paper);
  padding: 13px 24px;

  &:hover {
    background: var(--soft);
  }
`;

export const secondary = css`
  border-bottom: 1px solid var(--ink);
  padding: 4px 0;

  &::after {
    /* The second line hides the arrow from screen readers. A browser that does
       not know the text after the slash takes the first one. */
    content: ' →';
    content: ' →' / '';
  }

  &:hover {
    border-color: var(--accent);
    color: var(--accent);
  }
`;

export const install = css`
  align-items: baseline;
  border-top: 1px dashed var(--line);
  color: var(--muted);
  display: flex;
  font: 13px/1.55 var(--mono);
  gap: 12px;
  margin-top: 40px;
  padding-top: 18px;

  > span {
    color: var(--accent);
  }

  code {
    min-width: 0;
  }

  /* A line would break at the hyphens of the name */
  code span {
    white-space: nowrap;
  }
`;

export const copy = css`
  background: var(--sheet);
  border: 1px solid var(--line);
  border-radius: 2px;
  font: 500 11px var(--mono);
  margin-left: auto;
  padding: 5px 9px;

  &:hover {
    border-color: var(--muted);
    color: var(--ink);
  }
`;

export const why = css`
  border-top: 1px solid var(--line);
  padding: 86px 0 80px;
`;

export const sectionTitle = css`
  font-family: var(--display);
  font-size: 42px;
  font-weight: 400;
  letter-spacing: -0.015em;
  margin-bottom: 42px;
`;

export const points = css`
  counter-reset: point;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  list-style: none;
  row-gap: 36px;

  @media ${NARROW} {
    grid-template-columns: 1fr 1fr;
  }

  @media (max-width: 560px) {
    grid-template-columns: 1fr;
  }

  li {
    border-left: 1px solid var(--line);
    counter-increment: point;
    padding: 2px 26px 6px 22px;
  }

  li::before {
    color: var(--accent);
    content: '№ ' counter(point);
    display: block;
    font-family: var(--display);
    font-size: 20px;
    font-style: italic;
    margin-bottom: 18px;
  }

  h3 {
    font-size: 18px;
    font-weight: 600;
    line-height: 1.3;
    margin-bottom: 8px;
  }

  p {
    color: var(--soft);
    font-size: 15.5px;
  }
`;

export const family = css`
  background: var(--panel);
  border-top: 1px solid var(--line);
  padding: 76px 0 88px;
`;

export const cards = css`
  display: grid;
  gap: 24px;
  grid-template-columns: 1fr 1fr;

  @media ${NARROW} {
    grid-template-columns: 1fr;
  }
`;

export const card = css`
  background: var(--sheet);
  border: 1px solid var(--line);
  padding: 26px 30px 30px;

  &:hover {
    border-color: var(--muted);
  }

  small,
  b {
    display: block;
  }

  small {
    color: var(--muted);
    font: 500 10px var(--mono);
    letter-spacing: 0.12em;
    margin-bottom: 12px;
    text-transform: uppercase;
  }

  b {
    font-family: var(--display);
    font-size: 30px;
    font-weight: 400;
    margin-bottom: 8px;
  }

  p {
    color: var(--soft);
    font-size: 15.5px;
  }
`;
