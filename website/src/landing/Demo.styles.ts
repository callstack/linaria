import { css } from '@linaria/core';

export const demo = css`
  min-width: 0;
`;

export const tabs = css`
  display: flex;
  gap: 24px;
  margin-bottom: 16px;
`;

export const tab = css`
  border-bottom: 2px solid transparent;
  color: var(--muted);
  font: 500 12.5px var(--mono);
  padding-bottom: 5px;

  &:hover {
    color: var(--ink);
  }

  &[aria-selected='true'] {
    border-color: var(--accent);
    color: var(--ink);
    font-weight: 600;
  }
`;

/** A specimen: a sheet with a double hairline frame. */
export const pane = css`
  background: var(--sheet);
  border: 1px solid var(--line);
  box-shadow: 0 16px 32px -22px rgba(42, 26, 44, 0.35);
  position: relative;

  &::after {
    border: 1px solid var(--line);
    content: '';
    inset: 4px;
    opacity: 0.55;
    pointer-events: none;
    position: absolute;
  }

  /* Its ground is the sheet of the pane: theme.test.js checks the contrast of
     code on it */
  pre {
    font-size: 13px;
    line-height: 1.7;
    overflow-x: auto;
    padding: 12px 22px 20px;
    tab-size: 2;
  }

  /* What travels through the three panes */
  .travel {
    background: var(--travel-bg);
    border-radius: 2px;
    padding: 1px 2px;
  }

  /* The highlighter writes the colour of each token into its style */
  .travel span {
    color: var(--travel-text) !important;
  }
`;

export const caption = css`
  align-items: baseline;
  display: flex;
  gap: 10px;
  padding: 16px 22px 0;

  i {
    color: var(--accent);
    font-family: var(--display);
    font-size: 15px;
  }

  b {
    font: 500 12.5px var(--mono);
  }

  small {
    color: var(--muted);
    font: 500 10px var(--mono);
    letter-spacing: 0.12em;
    margin-left: auto;
    text-transform: uppercase;
  }
`;

/** What happens between two panes. */
export const press = css`
  align-items: center;
  color: var(--soft);
  display: flex;
  font-family: var(--display);
  font-size: 14.5px;
  font-style: italic;
  gap: 14px;
  padding: 8px 0 8px 34px;

  &::before {
    border-left: 1px dashed var(--accent);
    content: '';
    height: 26px;
  }
`;
