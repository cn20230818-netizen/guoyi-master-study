import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { sceneFor, paintings, studyScenes } from '../src/ui/scenes.js';

test('Every chapter, step, and result opens its own painting', () => {
  const routes = ['/', '/library', '/masters', '/masters/zhang', '/masters/liu', '/masters/tu', '/method'];
  const ids = [
    ...routes.map((route) => sceneFor(route)),
    ...Array.from({ length: 5 }, (_, step) => sceneFor('/study', step)),
    sceneFor('/study', 4, 'complete'),
  ];
  assert.equal(studyScenes.length, 5);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.ok(paintings[id]?.title);
  assert.equal(sceneFor('/study', 0, 'emergency'), null);
  assert.equal(sceneFor('/unknown'), null);
  assert.equal(sceneFor('/constructor'), null);
});

test('The gallery has a named local artwork for each scene including both information pages', () => {
  const registry = readFileSync(new URL('../src/ui/art.js', import.meta.url), 'utf8');
  assert.ok(paintings.goose && paintings.lantern);
  for (const [id, scene] of Object.entries(paintings)) {
    assert.ok(scene.title && scene.alt);
    assert.ok(registry.includes("require('../../assets/" + id + ".jpg')"), id);
    assert.ok(existsSync(new URL('../assets/' + id + '.jpg', import.meta.url)), id);
  }
});
