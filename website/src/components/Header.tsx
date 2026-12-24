import { REPO_URL } from '../../scripts/site.js';
import { wrap } from '../theme/base.styles';

import {
  brand,
  nav,
  release,
  search,
  toggle,
  tools,
  top,
} from './Header.styles';
import { Logo } from './Logo';

type Props = { version: string; current?: 'docs' };

export const Header = ({ version, current }: Props) => (
  <header className={wrap}>
    <div className={top}>
      <a className={brand} href="/" aria-label="Linaria">
        <Logo />
      </a>
      <nav className={nav} aria-label="Main">
        <a href="/docs/" aria-current={current === 'docs' ? 'true' : undefined}>
          Docs
        </a>
        <a href="/docs/api/">API</a>
        <a href="/docs/migration-guide/">Migration</a>
        <a href={REPO_URL}>GitHub</a>
      </nav>
      <div className={tools}>
        <button className={search} type="button" data-search-open="">
          <span>Search docs</span>
          <kbd>⌘K</kbd>
        </button>
        <span className={release}>v{version}</span>
        <button
          className={toggle}
          type="button"
          aria-label="Switch the theme"
          data-theme-switch=""
        >
          ◐
        </button>
      </div>
    </div>
  </header>
);
