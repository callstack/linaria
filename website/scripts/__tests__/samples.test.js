import assert from 'node:assert/strict';
import { test } from 'node:test';

import { compileSamples } from '../samples.js';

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
