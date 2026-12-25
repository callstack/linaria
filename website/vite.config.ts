import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import wyw from '@wyw-in-js/vite';
import {
  defineConfig,
  normalizePath,
  type Plugin,
  type ViteDevServer,
} from 'vite';

import { DOCS_DIR, WEBSITE_DIR } from './scripts/site.js';
import type { render } from './src/entry-prerender.tsx';

// Vite reloads a page when a file that the browser loads changes. The pages are
// made of files the browser never sees: the documents, the components and the
// samples of the demo. An edit of one of them reloads the page too.
const reloadOnEdit = ({ environments, watcher, ws }: ViteDevServer) => {
  const folders = [DOCS_DIR, join(WEBSITE_DIR, 'src')].map(
    (folder) => `${normalizePath(folder)}/`
  );
  watcher.add(DOCS_DIR);
  watcher.on('all', (_event, path) => {
    const file = normalizePath(path);
    const { moduleGraph } = environments.client;
    if (
      folders.some((folder) => file.startsWith(folder)) &&
      !moduleGraph.getModulesByFile(file)?.size
    ) {
      ws.send({ type: 'full-reload' });
    }
  });
};

// The build writes every page and the search index into dist/ with
// scripts/build-pages.js. The dev server makes the same on request.
const pages = (): Plugin => ({
  name: 'linaria-site-pages',
  apply: 'serve',
  configureServer(server) {
    reloadOnEdit(server);
    server.middlewares.use((req, res, next) => {
      const { pathname } = new URL(req.url ?? '/', 'http://localhost');
      const isIndex = pathname === '/search-index.json';
      const isPage = pathname.endsWith('/') || pathname.endsWith('.html');
      if (
        !(isPage || isIndex) ||
        (req.method !== 'GET' && req.method !== 'HEAD')
      ) {
        next();
        return;
      }

      const respond = async () => {
        const { loadDocs } = await import('./scripts/docs.js');
        const docs = await loadDocs();
        if (isIndex) {
          const { buildSearchIndex } = await import(
            './scripts/search-index.js'
          );
          const json = JSON.stringify(buildSearchIndex(docs));
          res.setHeader('Content-Type', 'application/json');
          res.end(req.method === 'HEAD' ? undefined : json);
          return;
        }

        const { loadPages, renderPage } = await import('./scripts/pages.js');
        const pageList = await loadPages(docs);
        const page = pageList.find(({ path }) => path === pathname);
        if (page === undefined) {
          next();
          return;
        }

        const entry = (await server.ssrLoadModule(
          '/src/entry-prerender.tsx'
        )) as { render: typeof render };
        // The render above has already extracted the CSS of an edited file, so
        // the plugin sees no change when the browser asks for that file, and the
        // old CSS would stay. Every page load reads the CSS again.
        const { moduleGraph } = server.environments.client;
        for (const module of moduleGraph.idToModuleMap.values()) {
          if (module.id?.endsWith('.wyw-in-js.css')) {
            moduleGraph.invalidateModule(module);
          }
        }

        const template = await readFile(
          join(WEBSITE_DIR, 'index.html'),
          'utf8'
        );
        const html = await server.transformIndexHtml(
          page.path,
          renderPage(page, template, entry.render)
        );
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(req.method === 'HEAD' ? undefined : html);
      };
      respond().catch(next);
    });
  },
});

export default defineConfig({
  root: WEBSITE_DIR,
  // Without the single-page fallback an unknown address is a 404, as on the
  // deployed site.
  appType: 'mpa',
  plugins: [pages(), wyw()],
});
