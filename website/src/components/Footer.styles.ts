import { css } from '@linaria/core';

export const links = css`
  border-top: 1px solid var(--line);
  color: var(--muted);
  display: flex;
  flex-wrap: wrap;
  font-size: 15px;
  gap: 12px 28px;
  padding: 32px 0 36px;

  a:hover {
    color: var(--accent);
  }
`;
