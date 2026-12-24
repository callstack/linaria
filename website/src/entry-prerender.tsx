import type { ReactNode } from 'react';
// React 16 is CommonJS, and Node does not see its named exports.
import ReactDOMServer from 'react-dom/server';

import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { pageTitle, wrap } from './theme/base.styles';
import type { View } from './types';

const page = (version: string, content: ReactNode) => (
  <>
    <Header version={version} />
    <main className={wrap}>{content}</main>
    <Footer />
  </>
);

const renderView = (view: View) => {
  switch (view.kind) {
    case 'landing':
      return page(view.version, <h1 className={pageTitle}>Linaria</h1>);
    case 'not-found':
      return page(view.version, <h1 className={pageTitle}>Page not found</h1>);
    default:
      throw new Error(`There is no component for the view "${view.kind}"`);
  }
};

/** The body of a page as static HTML. */
export const render = (view: View): string =>
  ReactDOMServer.renderToStaticMarkup(renderView(view));
