import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export { REPO_URL, SITE_ORIGIN } from '../src/site-info.js';

export const WEBSITE_DIR = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '..'
);
export const REPO_ROOT = resolve(WEBSITE_DIR, '..');
export const DOCS_DIR = resolve(REPO_ROOT, 'docs');
export const DIST_DIR = resolve(WEBSITE_DIR, 'dist');
