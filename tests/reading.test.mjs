import assert from 'node:assert/strict';
import test from 'node:test';
import { library, filterLibrary } from '../src/lib/library.js';
import { readBookmarks, toggleBookmark, formatReference } from '../src/lib/reading.js';

test('Local bookmarks only restore known, distinct URLs and tolerate damaged storage', () => {
  const url = library[0].url;
  for (const raw of [null, undefined, 'null', '{}', '[', '"text"', '[1,false]']) {
    assert.deepEqual(readBookmarks(raw), []);
  }
  assert.deepEqual(readBookmarks(JSON.stringify([url, 'https://example.com', url, null])), [url]);
});

test('A bookmark stays with the same paper across searches and can be removed', () => {
  const item = filterLibrary('', '涂晋文 2026')[1];
  const initial = Object.freeze([library[0].url]);
  const next = toggleBookmark(initial, item.url);
  assert.deepEqual(next, [item.url, ...initial]);
  assert.deepEqual(toggleBookmark(next, item.url), initial);
  assert.deepEqual(toggleBookmark(next, 'https://example.com'), next);
  const saved = readBookmarks(JSON.stringify(next));
  assert.deepEqual(
    filterLibrary('tu', item.title).filter((paper) => saved.includes(paper.url)),
    [item],
  );
  assert.equal(filterLibrary('liu', '').filter((paper) => saved.includes(paper.url)).length, 0);
});

test('Copied records preserve the supplied citation, DOI and source without invented metadata', () => {
  for (const item of library) {
    const output = formatReference(item);
    assert.ok(output.startsWith(item.title + '\n'));
    assert.ok(output.endsWith(item.url));
    assert.ok(output.includes(item.citation || item.kind));
    assert.equal(output.includes('DOI '), !!item.doi);
    if (item.doi) assert.ok(output.includes('DOI ' + item.doi));
    assert.doesNotMatch(output, /undefined|null|\n\n/);
    assert.ok(!output.includes(item.note));
  }
});
