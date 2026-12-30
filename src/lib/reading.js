import { library } from './library.js';

const known = new Set(library.map((item) => item.url));

export function readBookmarks(raw) {
  try {
    const saved = JSON.parse(raw);
    return Array.isArray(saved) ? [...new Set(saved.filter((url) => known.has(url)))] : [];
  } catch {
    return [];
  }
}

export function toggleBookmark(saved, url) {
  if (!known.has(url)) return saved;
  return saved.includes(url) ? saved.filter((entry) => entry !== url) : [url, ...saved];
}

export function formatReference(item) {
  return [item.title, item.citation || item.kind, item.doi && 'DOI ' + item.doi, item.url]
    .filter(Boolean)
    .join('\n');
}
