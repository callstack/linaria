import { REPO_URL } from '../../scripts/site.js';
import { wrap } from '../theme/base.styles';

import { footer, links } from './Footer.styles';

export const Footer = () => (
  <footer className={footer}>
    <div className={wrap}>
      <nav className={links} aria-label="Project">
        <a href={`${REPO_URL}/blob/master/LICENSE`}>MIT License</a>
        <a href={REPO_URL}>GitHub</a>
        <a href="https://www.npmjs.com/package/@linaria/core">npm</a>
        <a href={`${REPO_URL}/releases`}>Releases</a>
      </nav>
    </div>
  </footer>
);
