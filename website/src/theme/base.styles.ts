import { css } from '@linaria/core';

import { NARROW } from './breakpoints';

export const base = css`
  :global() {
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    html {
      -webkit-text-size-adjust: 100%;
    }

    body {
      -webkit-font-smoothing: antialiased;
      background: var(--paper);
      color: var(--ink);
      font-family: var(--text);
      font-size: 17px;
      line-height: 1.55;
    }

    a {
      color: inherit;
      text-decoration: none;
    }

    button {
      background: none;
      border: 0;
      color: inherit;
      cursor: pointer;
      font: inherit;
    }

    code,
    pre,
    kbd {
      font-family: var(--mono);
    }

    :focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 3px;
    }
  }
`;

/** The column that holds the content of every page. */
export const wrap = css`
  margin: 0 auto;
  max-width: 1200px;
  padding: 0 36px;

  @media ${NARROW} {
    padding: 0 20px;
  }
`;

export const pageTitle = css`
  font-family: var(--display);
  font-size: clamp(44px, 6.3vw, 80px);
  font-weight: 400;
  letter-spacing: -0.022em;
  line-height: 1.02;
  padding: 78px 0 104px;
`;
