import { cx } from '@linaria/core';

import { REPO_URL } from '../../scripts/site.js';
import { wrap } from '../theme/base.styles';

import {
  brand,
  menu,
  nav,
  navBesideMenu,
  release,
  search,
  toggle,
  tools,
  top,
} from './Header.styles';
import { Logo } from './Logo';
import { SearchDialog } from './SearchDialog';

type Props = {
  version: string;
  current?: 'docs';
  /** The id of the menu that a narrow page opens as a drawer. */
  menuId?: string;
};

export const Header = ({ version, current, menuId }: Props) => (
  <header className={wrap}>
    <div className={top}>
      <a className={brand} href="/" aria-label="Linaria">
        <Logo />
      </a>
      <nav className={cx(nav, menuId && navBesideMenu)} aria-label="Main">
        <a href="/docs/" aria-current={current === 'docs' ? 'true' : undefined}>
          Docs
        </a>
        <a href="/docs/api/">API</a>
        <a href="/docs/migration-guide/">Migration</a>
        <a href={REPO_URL}>GitHub</a>
      </nav>
      <div className={tools}>
        <button
          className={search}
          type="button"
          aria-haspopup="dialog"
          data-search-open=""
          data-needs-js=""
        >
          <span>
            Search<span> docs</span>
          </span>
          {/* client/search.ts writes the keys of the platform into it */}
          <kbd />
        </button>
        <span className={release}>v{version}</span>
        <button
          className={toggle}
          type="button"
          aria-label="Switch the theme"
          data-theme-switch=""
          data-needs-js=""
        >
          ◐
        </button>
        {menuId && (
          <a className={menu} href={`#${menuId}`} data-drawer-open="">
            Menu
          </a>
        )}
      </div>
    </div>
    <SearchDialog />
  </header>
);
