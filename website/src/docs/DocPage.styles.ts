import { css } from '@linaria/core';

import { NARROW, WIDE } from '../theme/breakpoints';

export const docs = css`
  display: grid;
  gap: clamp(28px, 4.4vw, 56px);
  grid-template-columns: 220px minmax(0, 1fr) 200px;
  padding: 28px 0 88px;

  @media ${NARROW} {
    grid-template-columns: minmax(0, 1fr);
    padding-bottom: 56px;
  }
`;

/** The small capitals above a list and in the pager. */
export const label = css`
  color: var(--muted);
  font: 500 10px var(--mono);
  letter-spacing: 0.12em;
  margin: 6px 0 10px;
  text-transform: uppercase;
`;

/** Stays in view next to a long article and scrolls by itself. */
export const side = css`
  align-self: start;
  max-height: calc(100vh - 24px);
  overflow-y: auto;
  padding-bottom: 24px;
  position: sticky;
  top: 24px;

  @media ${NARROW} {
    display: none;
  }
`;

export const menu = css`
  div + div {
    margin-top: 28px;
  }

  ul {
    list-style: none;
  }

  a {
    border-left: 1px solid var(--line);
    color: var(--soft);
    display: block;
    font-size: 15px;
    padding: 5px 0 5px 14px;
  }

  a:hover {
    color: var(--accent);
  }

  a[aria-current] {
    border-left: 2px solid var(--accent);
    color: var(--accent);
    font-weight: 600;
    padding-left: 13px;
  }

  /* The boxes around the menu scroll and would cut an outer ring */
  a:focus-visible {
    outline-offset: -2px;
  }
`;

export const article = css`
  min-width: 0;
`;

export const crumb = css`
  color: var(--muted);
  font: 500 10.5px var(--mono);
  letter-spacing: 0.12em;
  margin: 8px 0 16px;
  text-transform: uppercase;

  span {
    margin: 0 6px;
  }
`;

export const title = css`
  font-family: var(--display);
  font-size: clamp(40px, 5vw, 54px);
  font-weight: 400;
  letter-spacing: -0.02em;
  line-height: 1.05;
  margin-bottom: 18px;
  overflow-wrap: break-word;
`;

export const codeBlock = css`
  margin: 18px 0 22px;
  position: relative;
`;

export const copy = css`
  background: var(--sheet);
  border: 1px solid var(--line);
  border-radius: 2px;
  color: var(--muted);
  font: 500 11px var(--mono);
  padding: 5px 9px;
  position: absolute;
  right: 8px;
  top: 8px;

  &:hover {
    border-color: var(--muted);
    color: var(--ink);
  }

  /* With a mouse it covers the code only while it is wanted */
  @media (hover: hover) {
    opacity: 0;

    div:hover > &,
    pre:focus-visible + &,
    &:focus-visible {
      opacity: 1;
    }
  }
`;

export const pager = css`
  display: grid;
  gap: 16px;
  grid-template-columns: 1fr 1fr;
  margin-top: 44px;

  a {
    background: var(--sheet);
    border: 1px solid var(--line);
    font-family: var(--display);
    font-size: 22px;
    line-height: 1.3;
    min-width: 0;
    padding: 16px 18px;
  }

  a:hover {
    border-color: var(--muted);
  }

  a[rel='next'] {
    grid-column: 2;
    text-align: right;
  }

  small {
    color: var(--muted);
    display: block;
    font: 500 10px var(--mono);
    letter-spacing: 0.12em;
    margin-bottom: 4px;
    text-transform: uppercase;
  }
`;

export const aside = css`
  align-self: start;
  max-height: calc(100vh - 24px);
  overflow-wrap: break-word;
  overflow-y: auto;
  padding-bottom: 24px;
  position: sticky;
  top: 24px;

  a {
    color: var(--muted);
    display: block;
    font-size: 13.5px;
    padding: 4px 0;
  }

  a:hover {
    color: var(--ink);
  }

  a:focus-visible {
    outline-offset: -2px;
  }

  @media ${NARROW} {
    max-height: none;
    padding-bottom: 0;
    position: static;
  }
`;

export const toc = css`
  border-bottom: 1px solid var(--line);
  margin-bottom: 14px;
  padding-bottom: 14px;

  ul {
    list-style: none;
  }

  /* The section being read, marked by client/toc.ts */
  a[aria-current] {
    color: var(--ink);
  }

  @media ${NARROW} {
    display: none;
  }
`;

export const nested = css`
  padding-left: 12px;
`;

export const edit = css`
  width: fit-content;
`;

export const drawer = css`
  background: var(--paper);
  border: 0;
  border-top: 1px solid var(--line);
  color: var(--ink);
  padding: 28px 0 56px;
  position: static;
  width: 100%;

  @media ${WIDE} {
    display: none;
  }

  &:modal {
    border-right: 1px solid var(--line);
    border-top: 0;
    height: 100dvh;
    inset: 0 auto 0 0;
    max-height: none;
    overscroll-behavior: contain;
    padding: 22px 20px 40px;
    position: fixed;
    width: min(320px, 86vw);
  }

  &::backdrop {
    background: rgba(29, 19, 31, 0.5);
  }

  @media (prefers-reduced-motion: no-preference) {
    &:modal {
      animation: slide 0.2s ease-out;
    }
  }

  @keyframes slide {
    from {
      transform: translateX(-100%);
    }
  }
`;

export const close = css`
  border: 1px solid var(--line);
  border-radius: 3px;
  display: block;
  font-size: 14px;
  margin: 0 0 20px auto;
  padding: 6px 14px;

  &:hover {
    border-color: var(--muted);
  }
`;
