import { issueLinks, isRelevant, mergePending } from './watch-utils.mjs';
import { literatureWatch as previous } from '../src/data/literature-watch.generated.js';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import crypto from 'node:crypto';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const generatedPath = resolve(root, 'src/data/literature-watch.generated.js');

const userAgent = 'Mozilla/5.0 (compatible; GuoyiMasterLiteratureBot/1.0; +https://www.guoyinaobing.cn)';

const { masters } = await import(pathToFileURL(resolve(root, 'src/data/catalog.js')).href);
const { literatureWatchConfig } = await import(
  pathToFileURL(resolve(root, 'src/data/literature-watch-config.js')).href
);

const blockedDomains = new Set([
  'duckduckgo.com',
  'www.baidu.com',
  'm.baidu.com',
  'zhidao.baidu.com',
  'wenku.baidu.com',
  'zhihu.com',
  'www.zhihu.com',
  'so.com',
  'www.so.com',
  'weibo.com',
  'www.weibo.com',
  'mp.weixin.qq.com',
]);

function hashText(value) {
  return crypto.createHash('sha256').update(value).digest('hex').slice(0, 12);
}

function stripTags(value) {
  return value
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function decodeDuckDuckGoUrl(rawUrl) {
  if (!rawUrl) {
    return null;
  }

  const decodedHtml = rawUrl.replace(/&amp;/g, '&');
  const absolute = decodedHtml.startsWith('//') ? `https:${decodedHtml}` : decodedHtml;

  try {
    const parsed = new URL(absolute);
    const redirectTarget = parsed.searchParams.get('uddg');
    return redirectTarget ? redirectTarget : absolute;
  } catch {
    return null;
  }
}

function normalizeUrl(url) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password || parsed.port) return null;
    parsed.hash = '';
    return parsed.toString();
  } catch {
    return null;
  }
}

async function fetchText(url) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(12000),
    redirect: 'error',
    headers: {
      'user-agent': userAgent,
      'accept-language': 'zh-CN,zh;q=0.9,en;q=0.8',
    },
  });

  if (response.status !== 200) {
    throw new Error(`HTTP ${response.status}`);
  }

  return response.text();
}

function extractDuckDuckGoResults(html) {
  const results = [];
  const regex = /<a[^>]*class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g;
  let match;

  while ((match = regex.exec(html))) {
    const url = decodeDuckDuckGoUrl(match[1]);
    const title = stripTags(match[2]);

    if (!url || !title) {
      continue;
    }

    const snippetSegment = html.slice(match.index, Math.min(match.index + 1800, html.length));
    const snippetMatch = snippetSegment.match(/<a[^>]*class="result__snippet"[^>]*>([\s\S]*?)<\/a>/);
    const snippet = snippetMatch ? stripTags(snippetMatch[1]) : '';
    const normalized = normalizeUrl(url);

    if (!normalized) {
      continue;
    }

    results.push({
      title,
      url: normalized,
      snippet,
    });
  }

  return results;
}

function domainAllowed(url, preferredDomains) {
  try {
    const hostname = new URL(url).hostname;

    if (blockedDomains.has(hostname)) {
      return false;
    }

    if (preferredDomains.length === 0) {
      return true;
    }

    return preferredDomains.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`));
  } catch {
    return false;
  }
}

function detectPublishedAt(html) {
  const date = html.match(
    /<meta[^>]+(?:article:published_time|citation_publication_date|publishdate|pubdate)["'][^>]*content=["'](\d{4}[-/]\d{2}[-/]\d{2})/i,
  );
  return date ? date[1].replaceAll('/', '-') : '';
}

function buildCandidate(masterId, query, result, pageMeta, preferredDomains) {
  const hostname = new URL(result.url).hostname;
  const id = hashText(`${masterId}:${result.url}`);

  return {
    id,
    masterId,
    title: result.title,
    url: result.url,
    sourceDomain: hostname,
    sourceType: preferredDomains.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`))
      ? '优先公开来源'
      : '公开网页线索',
    snippet: pageMeta.description?.slice(0, 180) || result.snippet?.slice(0, 180) || '待进一步人工核对页面摘要。',
    query,
    publishedAt: pageMeta.publishedAt,
    discoveredAt: new Date().toISOString(),
    reviewStatus: 'pending',
    note: '自动检索所得公开线索，需人工核验后再并入正式学术整理。',
  };
}

async function fetchPageMeta(url) {
  try {
    const html = await fetchText(url);
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const descriptionMatch =
      html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i);

    return {
      title: titleMatch ? stripTags(titleMatch[1]) : '',
      description: descriptionMatch ? stripTags(descriptionMatch[1]) : '',
      publishedAt: detectPublishedAt(html),
    };
  } catch {
    return {
      title: '',
      description: '',
      publishedAt: '',
    };
  }
}

let successfulLists = 0;

async function readIndex(url, parse) {
  try {
    const results = parse(await fetchText(url));
    if (!results.length) throw new Error('No recognizable article links');
    successfulLists++;
    return results;
  } catch (error) {
    console.warn(new URL(url).hostname, error.message);
    return [];
  }
}

const journalDomains = ['zzyz', 'hnzk', 'sdzy', 'hbzz', 'zyhs'].map((code) => code + '.cbpt.cnki.net');
const issues = (
  await Promise.all(
    journalDomains.map((domain) => {
      const url = 'https://' + domain + '/portal/journal/portal/client/index';
      return readIndex(url, (html) => issueLinks(html, url));
    }),
  )
).flat();

async function searchMaster(masterId, config) {
  const master = masters[masterId];
  const seen = new Set(master.sources.map((source) => normalizeUrl(source.url)));
  for (const item of previous.items) {
    if (item.masterId === masterId) seen.add(normalizeUrl(item.url));
  }
  const allowed = [...journalDomains, ...config.preferredDomains];
  const items = [];
  const collect = async (results, query) => {
    for (const result of results) {
      if (items.length >= 6) break;
      if (!isRelevant(result.title, master.name) || !domainAllowed(result.url, allowed) || seen.has(result.url))
        continue;
      seen.add(result.url);
      const meta = await fetchPageMeta(result.url);
      items.push(buildCandidate(masterId, query, result, meta, allowed));
    }
  };
  await collect(issues, '期刊公开目录');
  for (const query of config.queries) {
    if (items.length >= 6) break;
    const url = 'https://html.duckduckgo.com/html/?q=' + encodeURIComponent(query);
    await collect(await readIndex(url, extractDuckDuckGoResults), query);
  }
  return items;
}

const grouped = await Promise.all(
  Object.entries(literatureWatchConfig.masters).map(([id, config]) => searchMaster(id, config)),
);
if (!successfulLists) throw new Error('No readable indexes. Previous watch file preserved.');

const items = mergePending(previous.items, grouped.flat(), masters);
console.log('Readable lists:', successfulLists, 'Pending records:', items.length);
if (JSON.stringify(items) !== JSON.stringify(previous.items)) {
  const payload = { generatedAt: new Date().toISOString(), note: literatureWatchConfig.note, items };
  await writeFile(generatedPath, `export const literatureWatch = ${JSON.stringify(payload, null, 2)};\n`, 'utf8');
} else {
  console.log('No changes. Kept the previous snapshot.');
}
