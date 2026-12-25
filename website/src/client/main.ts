// The script of every page. The pages are static HTML, and the components that
// make them are not in this bundle, so their styles are named here.
import './anchor';
import './copy';
import './drawer';
import './search';
import './tabs';
import './theme';
import './toc';

import.meta.glob('../**/*.styles.ts', { eager: true });
