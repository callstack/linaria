import { css } from '@linaria/core';

export const top = css`
  align-items: center;
  border-bottom: 1px solid var(--line);
  display: flex;
  gap: 36px;
  padding: 22px 0;

  @media (max-width: 940px) {
    gap: 20px;
  }

  @media (max-width: 374px) {
    gap: 12px;
  }
`;

export const brand = css`
  color: var(--accent);

  svg {
    display: block;
    height: 32px;
    width: auto;
  }

  /* The logo and three controls fit in the 280 px of a small phone */
  @media (max-width: 374px) {
    svg {
      height: 24px;
    }
  }
`;

export const nav = css`
  display: flex;
  font-size: 15px;
  font-weight: 500;
  gap: 28px;

  a:hover,
  a[aria-current] {
    color: var(--accent);
  }

  @media (max-width: 940px) {
    a + a {
      display: none;
    }
  }
`;

/** On a page with a menu a narrow header has the menu instead of the links. */
export const navBesideMenu = css`
  @media (max-width: 940px) {
    display: none;
  }
`;

export const tools = css`
  align-items: center;
  display: flex;
  gap: 14px;
  margin-left: auto;

  @media (max-width: 940px) {
    gap: 8px;
  }
`;

export const search = css`
  align-items: center;
  background: var(--sheet);
  border: 1px solid var(--line);
  border-radius: 3px;
  color: var(--muted);
  display: flex;
  font-size: 14px;
  gap: 28px;
  padding: 8px 10px 8px 14px;

  kbd {
    border: 1px solid var(--line);
    border-radius: 3px;
    font-size: 11px;
    padding: 2px 6px;
  }

  kbd:empty {
    display: none;
  }

  &:hover {
    border-color: var(--muted);
  }

  /* A narrow header has only the word "Search" */
  @media (max-width: 940px) {
    padding: 6px 10px;

    kbd,
    span span {
      display: none;
    }
  }

  @media (max-width: 374px) {
    padding: 6px 8px;
  }
`;

export const release = css`
  color: var(--muted);
  font: 500 12px var(--mono);

  @media (max-width: 940px) {
    display: none;
  }
`;

export const toggle = css`
  border: 1px solid var(--line);
  border-radius: 50%;
  display: grid;
  font-size: 15px;
  height: 34px;
  place-items: center;
  width: 34px;

  &:hover {
    border-color: var(--muted);
  }
`;

export const menu = css`
  border: 1px solid var(--line);
  border-radius: 3px;
  font-size: 14px;
  padding: 6px 10px;

  &:hover {
    border-color: var(--muted);
  }

  @media (max-width: 374px) {
    padding: 6px 8px;
  }

  @media (min-width: 941px) {
    display: none;
  }
`;
