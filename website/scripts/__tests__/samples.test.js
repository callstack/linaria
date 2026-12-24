import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { styled as createStyled } from '@linaria/react';
import React from 'react';
import ReactDOMServer from 'react-dom/server.js';

import { compileSamples } from '../samples.js';
import { WEBSITE_DIR } from '../site.js';

/**
 * The attributes of the first tag, the declarations of `style` without spaces.
 * @param {string} html
 */
const attributesOf = (html) => {
  const tag = html.slice(0, html.indexOf('>'));
  return Object.fromEntries(
    [...tag.matchAll(/\s([\w-]+)="([^"]*)"/g)].map(([, name, value]) => [
      name,
      name === 'style' ? value.replace(/\s/g, '') : value,
    ])
  );
};

test('each sample shows what its compilation produced', async () => {
  const samples = await compileSamples();
  assert.deepEqual(
    samples.map((s) => s.id),
    ['styled', 'css', 'atomic']
  );
  for (const sample of samples) {
    assert.ok(sample.css.length > 0, sample.id);
    assert.ok(sample.classes.length > 0, sample.id);
    for (const name of sample.classes) {
      assert.ok(
        sample.css.includes(`.${name}`),
        `${sample.id}: ${name} in the CSS`
      );
      assert.ok(
        sample.markup.includes(name),
        `${sample.id}: ${name} in the markup`
      );
    }
    assert.match(sample.sourceHtml, /class="travel"/);
    assert.match(sample.cssHtml, /class="travel"/);
    assert.match(sample.markupHtml, /class="travel"/);
  }
  const [styled] = samples;
  const property = styled.css.match(/var\((--[\w-]+)\)/)[1];
  assert.ok(styled.markup.includes(`${property}: #b24592`));
});

test('the markup of the styled sample is what the component renders', async () => {
  const [sample] = await compileSamples();
  const source = readFileSync(
    join(WEBSITE_DIR, 'src/landing/samples/styled', sample.sourceFile),
    'utf8'
  );
  const prop = /props\.([\w$]+)/.exec(source)[1];
  const property = /var\(--([\w-]+)\)/.exec(sample.css)[1];

  // The options that the compiled sample passes to `styled`
  const Title = createStyled('h1')({
    name: 'Title',
    class: sample.classes.join(' '),
    propsAsIs: false,
    vars: { [property]: [(props) => props[prop]] },
  });
  const rendered = attributesOf(
    ReactDOMServer.renderToStaticMarkup(
      React.createElement(Title, { [prop]: '#b24592' })
    )
  );

  assert.deepEqual(rendered, attributesOf(sample.markup));
  assert.equal(rendered.style, `--${property}:#b24592`);
});
