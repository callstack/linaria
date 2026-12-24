import { css } from '@linaria/core';

// Latin subsets, served from public/fonts next to their licence texts
export const fonts = css`
  :global() {
    @font-face {
      font-display: swap;
      font-family: 'Instrument Sans';
      font-style: normal;
      font-weight: 400 700;
      src: url('/fonts/instrument-sans-latin.woff2') format('woff2');
    }

    @font-face {
      font-display: swap;
      font-family: 'JetBrains Mono';
      font-style: normal;
      font-weight: 100 800;
      src: url('/fonts/jetbrains-mono-latin.woff2') format('woff2');
    }

    @font-face {
      font-display: swap;
      font-family: 'Newsreader';
      font-style: normal;
      font-weight: 200 800;
      src: url('/fonts/newsreader-latin.woff2') format('woff2');
    }

    @font-face {
      font-display: swap;
      font-family: 'Newsreader';
      font-style: italic;
      font-weight: 200 800;
      src: url('/fonts/newsreader-latin-italic.woff2') format('woff2');
    }
  }
`;
