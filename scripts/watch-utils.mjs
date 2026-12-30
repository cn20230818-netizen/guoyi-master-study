// Only citation links on the journal's own public issue list are candidates.
export function issueLinks(html, journal) {
  const items = [];
  const links = /<a\b[^>]*\bhref=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  for (const [, href, label] of html.matchAll(links)) {
    let url;
    try {
      url = new URL(href, journal);
    } catch {
      continue;
    }
    if (
      url.origin !== new URL(journal).origin ||
      !/^\/portal\/journal\/portal\/client\/paper\/[a-f\d]{32}$/i.test(url.pathname)
    )
      continue;
    const title = label
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (title) items.push({ title, url: url.origin + url.pathname });
  }
  return items;
}

export function isRelevant(title, master) {
  return (
    title.replaceAll('涂', '凃').includes(master) &&
    /中风|眩晕|脑|痴呆|失眠|不寐|痫|颤|头痛|卒中|偏瘫|帕金森|抑郁|神经/.test(title)
  );
}

export function mergePending(previous, incoming, catalog) {
  const key = (item) => item.masterId + ':' + item.url.split('#')[0];
  const seen = new Set(Object.values(catalog).flatMap((m) => m.sources.map((s) => key({ ...s, masterId: m.id }))));
  const saved = new Map(previous.map((item) => [key(item), item]));
  const unique = [];
  for (const item of [...incoming, ...previous]) {
    const id = key(item);
    if (seen.has(id) || !catalog[item.masterId] || item.reviewStatus !== 'pending') continue;
    seen.add(id);
    unique.push(saved.get(id) || item);
  }
  return unique.sort((a, b) => b.discoveredAt.localeCompare(a.discoveredAt) || a.id.localeCompare(b.id));
}
