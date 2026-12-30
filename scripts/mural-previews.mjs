import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import Jimp from 'jimp-compact';

export async function renderPreview(bytes) {
  const painting = await Jimp.read(bytes);
  const encode = (width, quality) =>
    painting.clone().resize(width, Jimp.AUTO).quality(quality).getBufferAsync(Jimp.MIME_JPEG);
  const dataUri = (jpeg) => 'data:image/jpeg;base64,' + jpeg.toString('base64');
  const thumb = dataUri(await encode(128, 60));
  const hero = dataUri(await encode(336, 68));
  const card = await encode(960, 87);
  return { thumb, hero, card };
}

// Keep only one larger placeholder in each document. Swiping can use the tiny thumbnails offline.
export function pagePreviews(previews, first) {
  if (!previews[first]) throw new Error('Missing preview for ' + first);
  return Object.fromEntries(
    Object.entries(previews).map(([id, { uri, thumb, hero }]) => [
      id,
      { uri, thumb: id === first ? hero : thumb },
    ]),
  );
}

export async function exportPreviews(dist, artwork) {
  const output = resolve(dist, 'assets/previews');
  await mkdir(output, { recursive: true });
  const previews = {};
  for (const file of artwork) {
    const id = /^([a-z]+)\.[a-f0-9]+\.jpg$/.exec(file)?.[1];
    if (!id) continue;
    const original = await readFile(resolve(dist, 'assets/assets', file));
    const { thumb, hero, card } = await renderPreview(original);
    await writeFile(resolve(output, file), card);
    previews[id] = { thumb, hero, uri: '/assets/previews/' + file };
  }
  return previews;
}
