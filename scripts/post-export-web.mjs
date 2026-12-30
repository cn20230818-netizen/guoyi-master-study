import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { exportPreviews, pagePreviews } from './mural-previews.mjs';
import { appHead, exportInstall } from './mobile-install.mjs';
import { sceneFor } from '../src/ui/scenes.js';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const dist = resolve(root, 'dist');
const siteUrl = 'https://www.guoyinaobing.cn';
const customDomain = 'www.guoyinaobing.cn';
const sharedDescription =
  '三位国医大师脑病辨证路径、公开医案脉络与学术思维研习平台，供中医学习、教学与研究浏览。';
const sharedKeywords = '国医大师,脑病,中医,学术传承,辨证思维,张学文,刘祖贻,凃晋文,研习,公开医案';

const copies = [
  ['web-static/folio.css', 'dist/folio.css'],
  ['src/lib/transparency.js', 'dist/transparency.js'],
  ['web-static/b1828553539d3c95ec6ff1448bd0c061.txt', 'dist/b1828553539d3c95ec6ff1448bd0c061.txt'],
];

const routePages = [
  {
    routePath: '/library',
    directory: 'library',
    prefix: '../',
    title: '文献阁｜国医大师脑病学术传承馆',
    description: '按医家、病门、题名或年份检索三家文献与医案。',
  },
  {
    routePath: '/',
    directory: '',
    prefix: './',
    title: '国医大师脑病学术传承馆｜张学文、刘祖贻、凃晋文三家学脉研习',
    description:
      '以公开文献、官方转载医案与代表性学术思想为基础，重构张学文、刘祖贻、凃晋文三位国医大师的脑病辨证路径，用于学术学习、教学演示与研究浏览。',
  },
  {
    routePath: '/masters',
    directory: 'masters',
    prefix: '../',
    title: '三位国医大师总览｜国医大师脑病学术传承馆',
    description: '对照浏览张学文、刘祖贻、凃晋文三家学脉的核心命题、病机主轴与学术差异。',
  },
  {
    routePath: '/masters/zhang',
    directory: 'masters/zhang',
    prefix: '../../',
    title: '张学文｜国医大师脑病学术传承馆',
    description: '聚焦张学文“脑当为脏”“颅脑水瘀”学说，梳理中风、痫证、眩晕与痴呆的脑病辨治主轴。',
  },
  {
    routePath: '/masters/liu',
    directory: 'masters/liu',
    prefix: '../../',
    title: '刘祖贻｜国医大师脑病学术传承馆',
    description: '聚焦刘祖贻“六辨七治”“本虚标实”体系，理解脑病恢复期、后遗期与用药规律的层级拆解。',
  },
  {
    routePath: '/masters/tu',
    directory: 'masters/tu',
    prefix: '../../',
    title: '凃晋文｜国医大师脑病学术传承馆',
    description: '聚焦凃晋文急慢并治、痰瘀热风同参的脑病思路，观察眩晕、痴呆、失眠等过渡病门的机变。',
  },
  {
    routePath: '/study',
    directory: 'study',
    prefix: '../',
    title: '脑病研习入口｜国医大师脑病学术传承馆',
    description: '以急重风险、病门、病势、主症与本虚标实五步法，演练三位国医大师的脑病辨机路径。',
  },
  {
    routePath: '/method',
    directory: 'method',
    prefix: '../',
    title: '研究方法与资料边界｜国医大师脑病学术传承馆',
    description: '集中说明本站资料来源、整理原则、证据类型、使用说明与学习边界。',
  },
];

function relativizeAssets(html, prefix) {
  return html.replace(/((?:href|src)=["'])\/(?!\/)/g, `$1${prefix}`);
}

function injectMeta(html, page) {
  const canonical = `${siteUrl}${page.routePath === '/' ? '/' : page.routePath}`;
  const metaBlock = [
    `<meta name="description" content="${page.description}" />`,
    `<meta name="keywords" content="${sharedKeywords}" />`,
    '<meta name="theme-color" content="#0b2523" />',
    '<meta name="robots" content="index,follow" />',
    `<link rel="canonical" href="${canonical}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="国医大师脑病学术传承馆" />`,
    `<meta property="og:title" content="${page.title}" />`,
    `<meta property="og:description" content="${page.description}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${page.title}" />`,
    `<meta name="twitter:description" content="${page.description}" />`,
  ].join('\n    ');

  return html
    .replace(/<html lang="en">/, '<html lang="zh-CN">')
    .replace(/<title>.*?<\/title>/, `<title>${page.title}</title>`)
    .replace('</title>', `</title>\n    ${metaBlock}`);
}

function withSpaFallback(html, page) {
  const fallbackScript = `<script>window.__SITE_ROUTE__=${JSON.stringify(page.routePath)};</script>`;
  return html.replace('</head>', `  ${fallbackScript}\n  </head>`);
}

function buildRouteHtml(indexHtml, page) {
  const head = process.env.READER_BUILD ? '' : appHead.replaceAll('href="./', 'href="' + page.prefix);
  const withMeta = injectMeta(indexHtml, page).replace('</head>', head + '</head>');
  const withRoute = withSpaFallback(withMeta, page);
  // React replaces the initial reader content on startup. Keep help visible on older WebViews.
  const shell = process.env.READER_BUILD
    ? withRoute.replace('<div id="root"></div>', `<div id="root">
        <div style="background:#0b2523;color:#ffebbd;padding:10vh 8vw;min-height:100vh;line-height:1.7">
          <h1>脑病学脉研习</h1><p>正在打开研习馆…</p>
          <p>若长时间停在这里，请更新 Android 系统 WebView 或 Chrome，再重新打开。</p>
          <a style="color:white" href="${siteUrl}/">联网打开研习馆</a>
        </div></div>`)
    : withRoute;
  // Metro's deferred script can download while the browser receives the thumbnails.
  const data = pagePreviews(previews, sceneFor(page.routePath));
  return relativizeAssets(shell, page.prefix).replace(
    '</body>',
    '<script>window.__MURAL_PREVIEWS__=' + JSON.stringify(data) + ';</script></body>',
  );
}

const indexPath = resolve(dist, 'index.html');
const artwork = await readdir(resolve(dist, 'assets/assets'));
const previews = await exportPreviews(dist, artwork);
const rawIndexHtml = await readFile(indexPath, 'utf8');

for (const [source, target] of copies) {
  const sourcePath = resolve(root, source);
  const targetPath = resolve(root, target);
  await mkdir(dirname(targetPath), { recursive: true });
  await copyFile(sourcePath, targetPath);
}

const folio = await readFile(resolve(root, 'web-static/folio.js'), 'utf8');
await writeFile(resolve(dist, 'folio.js'), folio.replace('../src/lib/transparency.js', './transparency.js'));

// Reuse Metro's hashed gallery assets on the two standalone pages.
for (const [page, id] of [
  ['privacy-policy', 'lantern'],
  ['support', 'goose'],
]) {
  const file = artwork.find((name) => name.startsWith(id + '.') && name.endsWith('.jpg'));
  if (!file) throw new Error('Missing artwork for ' + page);
  const source = await readFile(resolve(root, 'web-static', page + '.html'), 'utf8');
  const html = source
    .replace('../assets/' + id + '.jpg', './assets/assets/' + file)
    .replace('--painting:', '--preview: url("' + previews[id].hero + '"); --painting:');
  await writeFile(resolve(dist, page + '.html'), html);
}

for (const page of routePages) {
  const outputPath = page.directory
    ? resolve(dist, page.directory, 'index.html')
    : resolve(dist, 'index.html');
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, buildRouteHtml(rawIndexHtml, page));
}

const rootHtml = buildRouteHtml(rawIndexHtml, {
  ...routePages.find((page) => page.routePath === '/'),
  prefix: '/',
});
const fallbackHtml = rootHtml.replace(
  'name="robots" content="index,follow"',
  'name="robots" content="noindex"',
);

const sitemapEntries = [
  ...routePages.map(
    (page) => `<url><loc>${siteUrl}${page.routePath === '/' ? '/' : page.routePath}</loc></url>`,
  ),
  `<url><loc>${siteUrl}/privacy-policy.html</loc></url>`,
  `<url><loc>${siteUrl}/support.html</loc></url>`,
  `<url><loc>${siteUrl}/download.html</loc></url>`,
].join('\n  ');

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  ${sitemapEntries}\n</urlset>\n`;

const robotsTxt = `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`;

await writeFile(resolve(dist, '404.html'), fallbackHtml);
await writeFile(resolve(dist, '.nojekyll'), '');
await writeFile(resolve(dist, 'CNAME'), `${customDomain}\n`);
await writeFile(resolve(dist, 'sitemap.xml'), sitemapXml);
await writeFile(resolve(dist, 'robots.txt'), robotsTxt);

if (!process.env.READER_BUILD) await exportInstall(root, artwork, previews);

console.log('Prepared dist/ for GitHub Pages deployment.');
