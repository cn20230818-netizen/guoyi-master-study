import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import Jimp from 'jimp-compact';
import { pagePreviews, renderPreview } from '../scripts/mural-previews.mjs';

test('Page previews have the expected dimensions and retain the original aspect ratio', async () => {
  const file = await readFile(new URL('../assets/pipa.jpg', import.meta.url));
  const { thumb, hero, card } = await renderPreview(file);
  assert.match(thumb, /^data:image\/jpeg;base64,/);
  const small = await Jimp.read(Buffer.from(thumb.split(',')[1], 'base64'));
  const first = await Jimp.read(Buffer.from(hero.split(',')[1], 'base64'));
  const medium = await Jimp.read(card);
  assert.deepEqual([small.bitmap.width, small.bitmap.height], [128, 64]);
  assert.deepEqual([first.bitmap.width, first.bitmap.height], [336, 168]);
  assert.deepEqual([medium.bitmap.width, medium.bitmap.height], [960, 480]);
  assert.ok(thumb.length < 5000);
  assert.ok(card.length < file.length / 4);
});

test('Only the opening scene is embedded at the larger size', () => {
  const art = {
    lotus: { thumb: 'a', hero: 'large-a', uri: '/a' },
    deer: { thumb: 'b', hero: 'large-b', uri: '/b' },
  };
  assert.deepEqual(pagePreviews(art, 'deer'), {
    lotus: { thumb: 'a', uri: '/a' },
    deer: { thumb: 'large-b', uri: '/b' },
  });
  assert.throws(() => pagePreviews(art, 'absent'), /Missing preview/);
});
