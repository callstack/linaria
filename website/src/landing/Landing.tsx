import { Mark } from '../components/Logo';
import { wrap } from '../theme/base.styles';
import type { Sample } from '../types';

import { Demo } from './Demo';
import {
  actions,
  band,
  card,
  cards,
  copy,
  eyebrow,
  family,
  hero,
  headline,
  install,
  lead,
  ornament,
  points,
  primary,
  secondary,
  sectionTitle,
  why,
} from './Landing.styles';

export const Landing = ({ samples }: { samples: Sample[] }) => (
  <>
    <div className={band}>
      <div className={ornament}>
        <Mark />
      </div>
      <div className={wrap}>
        <div className={hero}>
          <div>
            <p className={eyebrow}>Zero-runtime CSS in JS</p>
            <h1 className={headline}>
              Write CSS in JS.
              <br />
              <em>Ship plain CSS.</em>
            </h1>
            <p className={lead}>
              Linaria extracts the styles you write next to your components into
              CSS files at build time. Values that change at runtime become CSS
              variables, so the browser never computes a style in JavaScript.
            </p>
            <div className={actions}>
              <a className={primary} href="/docs/">
                Get started
              </a>
              <a className={secondary} href="/docs/benefits/">
                Why Linaria
              </a>
            </div>
            <div className={install}>
              <span aria-hidden="true">$</span>
              <code>
                npm install @linaria/core @linaria/react{' '}
                <span>@wyw-in-js/babel-preset</span>
              </code>
              <button
                className={copy}
                type="button"
                aria-live="polite"
                data-copy=""
                data-needs-js=""
              >
                Copy
              </button>
            </div>
          </div>
          <Demo samples={samples} />
        </div>
      </div>
    </div>

    <section className={why}>
      <div className={wrap}>
        <h2 className={sectionTitle}>Why Linaria</h2>
        <ol className={points}>
          <li>
            <h3>No style runtime</h3>
            <p>
              Styles leave your bundle when you build. The browser downloads a
              CSS file and applies it; nothing parses or injects styles on load.
            </p>
          </li>
          <li>
            <h3>Dynamic through CSS variables</h3>
            <p>
              A value that depends on props compiles to a custom property. React
              sets it on the element, the stylesheet stays static.
            </p>
          </li>
          <li>
            <h3>It is real CSS</h3>
            <p>
              Nesting, media queries and source maps work as in a stylesheet,
              and Stylelint reads the template as CSS.
            </p>
          </li>
          <li>
            <h3>In the bundler you have</h3>
            <p>
              Bun, esbuild, Next.js, Parcel, Rollup, Rspack, Svelte, Vite and
              webpack build Linaria through one engine, wyw-in-js.
            </p>
          </li>
        </ol>
      </div>
    </section>

    <section className={family}>
      <div className={wrap}>
        <h2 className={sectionTitle}>One family</h2>
        <div className={cards}>
          <a className={card} href="https://wyw-in-js.dev">
            <small>The engine</small>
            <b>wyw-in-js</b>
            <p>
              Evaluates your modules at build time and extracts the CSS. Linaria
              is its first library, and you can write your own.
            </p>
          </a>
          <a className={card} href="https://dx-styles.dev">
            <small>A sibling</small>
            <b>dx-styles</b>
            <p>
              Typed style objects, recipes and themes for design systems,
              compiled by the same engine.
            </p>
          </a>
        </div>
      </div>
    </section>
  </>
);
