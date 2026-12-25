// React 16 is CommonJS, and Node does not see its named exports.
import ReactDOMServer from 'react-dom/server';

import { cx } from '@linaria/core';

import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { CONTENT_ID, SkipLink } from './components/SkipLink';
import { skipTarget } from './components/SkipLink.styles';
import { DocPage, MENU_ID } from './docs/DocPage';
import { Landing } from './landing/Landing';
import { pageTitle, wrap } from './theme/base.styles';
import type { View } from './types';

const renderView = (view: View) => {
  switch (view.kind) {
    case 'landing':
      return (
        <>
          <SkipLink />
          <Header version={view.version} />
          <main className={skipTarget} id={CONTENT_ID} tabIndex={-1}>
            <Landing samples={view.samples} />
          </main>
          <Footer />
        </>
      );
    case 'doc':
      return (
        <>
          <SkipLink />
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
      return (
        <>
          <SkipLink />
          <Header version={view.version} />
          <main className={cx(wrap, skipTarget)} id={CONTENT_ID} tabIndex={-1}>
            <h1 className={pageTitle}>Page not found</h1>
          </main>
          <Footer />
        </>
      );
  }
};

/** The body of a page as static HTML. */
export const render = (view: View): string =>
  ReactDOMServer.renderToStaticMarkup(renderView(view));
