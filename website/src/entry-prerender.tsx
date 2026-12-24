// React 16 is CommonJS, and Node does not see its named exports.
import ReactDOMServer from 'react-dom/server';

import { pageTitle } from './theme/base.styles';
import type { View } from './types';

const renderView = (view: View) => {
  switch (view.kind) {
    case 'landing':
      return <h1 className={pageTitle}>Linaria</h1>;
    case 'not-found':
      return <h1 className={pageTitle}>Page not found</h1>;
    default:
      throw new Error(`There is no component for the view "${view.kind}"`);
  }
};

/** The body of a page as static HTML. */
export const render = (view: View): string =>
  ReactDOMServer.renderToStaticMarkup(renderView(view));
