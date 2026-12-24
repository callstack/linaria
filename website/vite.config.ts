import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import wyw from '@wyw-in-js/vite';
import { defineConfig, type Plugin } from 'vite';

import { WEBSITE_DIR } from './scripts/site.js';
import type { render } from './src/entry-prerender.tsx';

// The build writes every page into dist/ with scripts/build-pages.js. The dev
// server renders the same pages on request.
const pages = (): Plugin => ({
  name: 'linaria-site-pages',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const { pathname } = new URL(req.url ?? '/', 'http://localhost');
      const isPage = pathname.endsWith('/') || pathname.endsWith('.html');
      if (!isPage || (req.method !== 'GET' && req.method !== 'HEAD')) {
        next();
        return;
      }

      const respond = async () => {
        const { loadPages, renderPage } = await import('./scripts/pages.js');
        const page = (await loadPages()).find(({ path }) => path === pathname);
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
