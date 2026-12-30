import { masters, orderedMasterIds } from '../data/catalog.js';

export function sourceKind(source) {
  if (source.kind) return source.kind;
  if (source.url.endsWith('.pdf')) return '文献目录';
  if (source.url.includes('szyyj.gd.gov.cn/')) return '转载医案';
  return '院校资料';
}

export const library = orderedMasterIds
  .flatMap((id) =>
    masters[id].sources.map((source) => ({
      ...source,
      kind: sourceKind(source),
      masterId: id,
      name: masters[id].name,
    })),
  )
  .sort((a, b) => {
    const year = (item) => Number(item.citation?.match(/\b(?:19|20)\d{2}\b/)?.[0] || 0);
    return Number(!!b.added) - Number(!!a.added) || year(b) - year(a);
  });

export function filterLibrary(masterId, query) {
  const normalize = (s) => s.toLowerCase().replaceAll('涂', '凃');
  const terms = normalize(query).trim().split(/\s+/);
  return library.filter((item) => {
    if (masterId && item.masterId !== masterId) return false;
    const text = normalize(
      [item.name, item.title, item.kind, item.citation, item.doi, item.url, item.note].join(' '),
    );
    return terms.every((term) =>
      /^(19|20)\d{2}$/.test(term) ? item.citation?.includes(term) : text.includes(term),
    );
  });
}
