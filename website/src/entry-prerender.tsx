import type { ReactNode } from 'react';
// React 16 is CommonJS, and Node does not see its named exports.
import ReactDOMServer from 'react-dom/server';

import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { DocPage, MENU_ID } from './docs/DocPage';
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
    case 'doc':
      return (
        <>
          <Header version={view.version} current="docs" menuId={MENU_ID} />
          <main className={wrap}>
            <DocPage
              doc={view.doc}
              groups={view.groups}
              editUrl={view.editUrl}
            />
          </main>
          <Footer />
        </>
      );
    case 'not-found':
    default:
      return page(view.version, <h1 className={pageTitle}>Page not found</h1>);
  }
};

/** The body of a page as static HTML. */
export const render = (view: View): string =>
  ReactDOMServer.renderToStaticMarkup(renderView(view));
