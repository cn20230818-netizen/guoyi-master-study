import assert from 'node:assert/strict';
import test from 'node:test';
import { levelFromStorage, materialFor } from '../src/lib/transparency.js';

test('Glass accepts both extremes and safely ignores invalid saved values', () => {
  for (const value of ['0', '1', '65', '100']) assert.equal(levelFromStorage(value), Number(value));
  for (const value of [null, undefined, '', ' ', 'x', '-1', '0.7', '101', 'NaN', 'Infinity']) {
    assert.equal(levelFromStorage(value), 72);
  }
});

test('Every slider step lightens the tint, keeping text, controls and art fully visible', () => {
  assert.equal(materialFor(0).alpha, 1);
  assert.equal(materialFor(72).alpha, 0.28);
  assert.equal(materialFor(100).alpha, 0);
  for (let n = 1; n <= 100; n++) {
    const surface = materialFor(n);
    assert.ok(materialFor(n - 1).alpha > surface.alpha);
    assert.ok(materialFor(n - 1).blur >= surface.blur);
    assert.ok(surface.blur >= 2);
    assert.ok(!('opacity' in surface));
  }
});
