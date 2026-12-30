import assert from 'node:assert/strict';
import test from 'node:test';
import { filterLibrary, library } from '../src/lib/library.js';
import { isRelevant, issueLinks, mergePending } from '../scripts/watch-utils.mjs';

test('Each record has one unique source, additions include publication information', () => {
  assert.ok(library.length >= 24);
  assert.equal(new Set(library.map((item) => item.url)).size, library.length);
  for (const item of library) {
    assert.equal(new URL(item.url).protocol, 'https:');
    if (item.added) assert.ok(item.kind && item.citation && item.note);
  }
});

test('Search combines filters, normalizes Tu, and does not confuse DOI digits with years', () => {
  assert.equal(filterLibrary('liu', '2022').length, 0);
  assert.equal(filterLibrary('', '涂晋文 2026').length, 2);
  assert.equal(filterLibrary('zhang', '中风 水瘀 2012').length, 1);
  assert.ok(filterLibrary('liu', '10.16305/j.1007-1334.2021.2012022').length);
  assert.match(filterLibrary('liu', '2020')[0].title, /恢复期/);
});

test('Only matching authors and titles from journal article pages qualify', () => {
  const url = 'https://zzyz.cbpt.cnki.net';
  const link = '/portal/journal/portal/client/paper/' + 'a'.repeat(32);
  const html = '<a href="' + link + '">凃晋文失眠经验</a><a href="https://example.com' + link + '">凃晋文中风</a>';
  assert.deepEqual(issueLinks(html, url), [{ title: '凃晋文失眠经验', url: url + link }]);
  assert.ok(isRelevant('涂晋文失眠经验', '凃晋文'));
  assert.equal(isRelevant('张学文简介', '张学文'), false);
  assert.equal(isRelevant('其他医家中风经验', '刘祖贻'), false);
});

test('Empty and partial updates preserve older pending items and exclude catalog records', () => {
  const catalog = { liu: { id: 'liu', sources: [{ url: 'https://example.com/known' }] } };
  const a = {
    id: 'a',
    masterId: 'liu',
    reviewStatus: 'pending',
    discoveredAt: '2026-01-01',
    url: 'https://example.com/a',
  };
  const b = { ...a, id: 'b', discoveredAt: '2026-01-02', url: 'https://example.com/b' };
  assert.deepEqual(mergePending([a], [], catalog), [a]);
  assert.deepEqual(
    mergePending(
      [a],
      [b, b, { ...a, discoveredAt: '2026-01-05' }, { ...a, url: 'https://example.com/known#title' }],
      catalog,
    ),
    [b, a],
  );
});
