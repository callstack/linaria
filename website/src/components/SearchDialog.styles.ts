import { css } from '@linaria/core';

import { NARROW } from '../theme/breakpoints';

export const dialog = css`
  background: var(--sheet);
  border: 1px solid var(--line);
  color: var(--ink);
  flex-direction: column;
  margin: 12vh auto auto;
  max-height: 76vh;
  max-width: none;
  width: min(640px, calc(100vw - 40px));

  &[open] {
    display: flex;
  }

  &::backdrop {
    background: rgba(29, 19, 31, 0.5);
  }

  /* The keyboard of a phone takes the lower half of the screen */
  @media ${NARROW} {
    margin-top: 20px;
    max-height: calc(100dvh - 40px);
  }
`;

export const bar = css`
  display: flex;
  gap: 10px;
  padding: 14px;
`;

/** Smaller text would make a phone zoom in. */
export const field = css`
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 3px;
  color: inherit;
  flex: 1;
  font: inherit;
  min-width: 0;
  padding: 8px 12px;

  &::placeholder {
    color: var(--muted);
    opacity: 1;
  }

  &:focus-visible {
    outline-offset: -1px;
  }
`;

export const close = css`
  border: 1px solid var(--line);
  border-radius: 3px;
  font-size: 14px;
  padding: 6px 14px;

  &:hover {
    border-color: var(--muted);
  }
`;

export const status = css`
  color: var(--soft);
  font-size: 15px;
  padding: 2px 16px 18px;

  &:empty {
    padding: 0;
  }
`;

/** The hits are made by client/search.ts and have no classes. */
export const hits = css`
  border-top: 1px solid var(--line);
  overflow-wrap: break-word;
  overflow-y: auto;
  overscroll-behavior: contain;

  a {
    border-left: 2px solid transparent;
    display: block;
    padding: 12px 16px 12px 14px;
  }

  a + a {
    border-top: 1px solid var(--line);
  }

  a[aria-selected='true'] {
    background: var(--panel);
    border-left-color: var(--accent);
  }

  a:hover b {
    text-decoration: underline;
    text-decoration-color: var(--accent);
    text-decoration-thickness: 1px;
    text-underline-offset: 0.2em;
  }

  small {
    color: var(--soft);
    display: block;
    font: 500 10px var(--mono);
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  b {
    display: block;
    font-family: var(--display);
    font-size: 20px;
    font-weight: 400;
    line-height: 1.3;
  }

  span {
    color: var(--soft);
    display: block;
    font-size: 14px;
    line-height: 1.45;
  }
`;
