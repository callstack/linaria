import { css } from '@linaria/core';

/** Above the window until it has the focus, then over the header. */
export const skip = css`
  background: var(--sheet);
  border: 1px solid var(--line);
  border-radius: 3px;
  font-size: 15px;
  left: 8px;
  padding: 8px 14px;
  position: absolute;
  top: 8px;
  z-index: 1;

  &:not(:focus) {
    transform: translateY(calc(-100% - 16px));
  }
`;

/** It has the focus only for the next Tab to start from: no mark around it. */
export const skipTarget = css`
  &:focus-visible {
    outline: none;
  }
`;
