import { createHash } from 'node:crypto';
import { copyFile, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import Jimp from 'jimp-compact';

export const appHead = `<link rel="manifest" href="./app.webmanifest">
    <link rel="apple-touch-icon" href="./guoyi-180.png">
    <meta name="apple-mobile-web-app-title" content="学脉研习">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="mobile-web-app-capable" content="yes">`;

export async function exportInstall(root, artwork, previews) {
  const input = name => resolve(root, 'web-static', name);
  const out = name => resolve(root, 'dist', name);
  const {version, sha256} = JSON.parse(await readFile(input('reader.json'), 'utf8'));
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw Error('Invalid Android release version');
  const apk = 'guoyi-reader-' + version + '.apk';
  const bytes = await readFile(input(apk));
  if (createHash('sha256').update(bytes).digest('hex') !== sha256) {
    throw Error('Android reader does not match the published checksum');
  }
  for (const file of [apk, 'install-qr.png', 'download.css']) await copyFile(input(file), out(file));
  const seal = await Jimp.read(await readFile(input('guoyi.png')));
  for (const size of [180, 192, 512]) {
    const png = await seal.clone().resize(size, size).getBufferAsync(Jimp.MIME_PNG);
    await writeFile(out('guoyi-' + size + '.png'), png);
  }
  const manifest = {
    id:'./', name:'国医大师脑病学脉研习', short_name:'学脉研习', lang:'zh-CN',
    start_url:'./', scope:'./', display:'standalone',
    background_color:'#0b2523', theme_color:'#0b2523',
    icons:[192,512].map(size=>({src:'./guoyi-'+size+'.png',sizes:size+'x'+size,type:'image/png'})),
  };
  await writeFile(out('app.webmanifest'), JSON.stringify(manifest, null, 2));
  const painting = artwork.find(name => name.startsWith('cranes.') && name.endsWith('.jpg'));
  if (!painting) throw Error('Missing download artwork');
  const page = (await readFile(input('download.html'), 'utf8'))
    .replace('</head>', appHead + '</head>')
    .replace('../assets/cranes.jpg', './assets/assets/' + painting)
    .replace('--painting:', '--preview: url("' + previews.cranes.hero + '"); --painting:')
    .replaceAll('{{APK}}', apk).replaceAll('{{VERSION}}', version)
    .replaceAll('{{SHA}}', sha256).replaceAll('{{SIZE}}', (bytes.length / 1e6).toFixed(1));
  await writeFile(out('download.html'), page);
}
