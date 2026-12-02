import sharp from 'sharp';
import { readdir, mkdir, rm, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

const root = fileURLToPath(new URL('../public/tryon/', import.meta.url));
const columns = 4;
// Reviewed outlines for supplied photos where similar fabric or posing defeats automatic detection.
const reviewed = JSON.parse(await readFile(new URL('./tryon-mask-regions.json', import.meta.url), 'utf8'));
const sha256 = async (path) => createHash('sha256').update(await readFile(path)).digest('hex');
const read = (path) => sharp(path).resize({ width: 500 }).toColourspace('srgb').ensureAlpha()
  .raw().toBuffer({ resolveWithObject: true });

function morphology(mask, width, height, radius, grow) {
  function pass(source, lines, length, lineStride, step) {
    const result = Buffer.alloc(source.length);
    const windowSize = 2 * radius + 1;
    for (let line = 0; line < lines; line++) {
      const start = line * lineStride;
      let count = 0;
      for (let i = 0; i <= radius && i < length; i++) count += source[start + i * step];
      for (let pos = 0; pos < length; pos++) {
        result[start + pos * step] = Number(grow ? count > 0 : count === windowSize);
        if (pos >= radius) count -= source[start + (pos - radius) * step];
        if (pos + radius + 1 < length) count += source[start + (pos + radius + 1) * step];
      }
    }
    return result;
  }
  return pass(pass(mask, height, width, width, 1), width, height, 1, width);
}

function flood(queue, visited, mask, width, target, tail) {
  function add(pixel) {
    if (mask[pixel] !== target || visited[pixel]) return;
    visited[pixel] = 1;
    queue[tail++] = pixel;
  }
  for (let head = 0; head < tail; head++) {
    const pixel = queue[head];
    if (pixel % width) add(pixel - 1);
    if (pixel % width < width - 1) add(pixel + 1);
    if (pixel >= width) add(pixel - width);
    if (pixel < mask.length - width) add(pixel + width);
  }
  return tail;
}

function isolate(mask, width, height) {
  const queue = new Int32Array(mask.length);
  const visited = new Uint8Array(mask.length);
  const labels = new Int32Array(mask.length);
  const sizes = [0];
  let largest = 0;
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i] || visited[i]) continue;
    queue[0] = i;
    visited[i] = 1;
    const count = flood(queue, visited, mask, width, 1, 1);
    for (let j = 0; j < count; j++) labels[queue[j]] = sizes.length;
    sizes.push(count);
    largest = Math.max(largest, count);
  }
  const minimum = Math.max(120, largest * .06);
  for (let i = 0; i < mask.length; i++) mask[i] = Number(sizes[labels[i]] >= minimum);
  let closed = morphology(morphology(mask, width, height, 9, true), width, height, 9, false);
  visited.fill(0);
  let tail = 0;
  for (let i = 0; i < closed.length; i++) {
    if (closed[i] || (i >= width && i < closed.length - width && i % width && i % width !== width - 1)) continue;
    visited[i] = 1;
    queue[tail++] = i;
  }
  flood(queue, visited, closed, width, 0, tail);
  for (let i = 0; i < closed.length; i++) closed[i] = Number(!visited[i]);
  closed = morphology(closed, width, height, 3, true);
  return { mask: closed, regions: sizes.filter((count) => count >= minimum).length };
}

if (!existsSync(root)) console.log('No try-on photo folders found.');
for (const folder of existsSync(root) ? await readdir(root, { withFileTypes: true }) : []) {
  if (!folder.isDirectory()) continue;
  const dir = join(root, folder.name);
  const basePath = join(dir, 'base.webp');
  if (!existsSync(basePath)) continue;
  const review = reviewed[folder.name];
  const verifiedReview = review && review.base === await sha256(basePath) ? review.variants : undefined;
  const original = await sharp(basePath).metadata();
  const { data: base, info: { width, height } } = await read(basePath);
  const maskDir = join(dir, 'masks');
  const previews = [];
  const raw = { width, height, channels: 4 };
  const previewPath = join(maskDir, '_preview.png');
  const tileWidth = 240, tileHeight = Math.round(height * tileWidth / width) + 22;
  const previewBase = await sharp(base, { raw }).flatten({ background: '#e8e8e8' }).png().toBuffer();
  for (const file of (await readdir(dir)).filter((name) => /^[tbse][23]\.webp$/.test(name))) {
    const path = join(dir, file);
    const key = file.slice(0, 2);
    const output = join(maskDir, `${key}.png`);
    const meta = await sharp(path).metadata();
    if (meta.width !== original.width || meta.height !== original.height) {
      console.warn(`${folder.name}/${key}: dimensions differ from base`);
      await rm(output, { force: true });
      continue;
    }
    const { data: variant } = await read(path);
    const changed = Buffer.alloc(width * height);
    let count = 0;
    for (let pixel = 0; pixel < changed.length; pixel++) {
      const i = pixel * 4;
      if (!base[i + 3] && !variant[i + 3]) continue;
      const difference = Math.max(
        Math.abs(base[i] - variant[i]),
        Math.abs(base[i + 1] - variant[i + 1]),
        Math.abs(base[i + 2] - variant[i + 2]),
        Math.abs(base[i + 3] - variant[i + 3]),
      );
      if (difference > 16) { changed[pixel] = 1; count++; }
    }
    const opened = morphology(morphology(changed, width, height, 2, false), width, height, 2, true);
    const { mask, regions } = isolate(opened, width, height);
    const covered = mask.reduce((sum, pixel) => sum + pixel, 0);
    const approved = verifiedReview?.[key];
    const outlines = approved && approved.variant === await sha256(path) ? approved.polygons : undefined;
    const source = outlines
      ? sharp(Buffer.from(`<svg width="${width}" height="${height}" viewBox="0 0 190 285" preserveAspectRatio="none">${outlines.map((points) => `<polygon points="${points}" fill="white"/>`).join('')}</svg>`)).extractChannel(3)
      : sharp(mask.map((value) => value * 255), { raw: { width, height, channels: 1 } });
    const alpha = await source.blur(2.6).toColourspace('b-w').raw().toBuffer();
    const rgba = Buffer.alloc(mask.length * 4, 255);
    const red = Buffer.alloc(rgba.length);
    for (let i = 0; i < alpha.length; i++) {
      rgba[4 * i + 3] = alpha[i];
      red[4 * i] = 255;
      red[4 * i + 3] = Math.round(alpha[i] * .57);
    }
    await mkdir(maskDir, { recursive: true });
    if (covered || outlines) await sharp(rgba, { raw }).png().toFile(output);
    else await rm(output, { force: true });
    const overlay = await sharp(previewBase).composite([{ input: red, raw }]).png().toBuffer();
    const tile = await sharp(overlay).resize(tileWidth).extend({
      top: 22, bottom: 0, left: 0, right: 0, background: '#e8e8e8',
    }).png().toBuffer();
    const label = Buffer.from(`<svg width="${tileWidth}" height="22"><text x="8" y="16" font-size="13">${key} · ${outlines ? 'reviewed outline' : `${regions} regions`}</text></svg>`);
    const input = await sharp(tile).composite([{ input: label, top: 0, left: 0 }]).png().toBuffer();
    const index = previews.length;
    previews.push({ input, left: index % columns * tileWidth, top: Math.floor(index / columns) * tileHeight });
    const finalCovered = alpha.reduce((sum, pixel) => sum + pixel / 255, 0);
    console.log(`${folder.name}/${key}: ${(100 * finalCovered / mask.length).toFixed(2)}% covered, ${regions} detected regions${outlines ? ', reviewed outline applied' : ''}`);
    if (count < 200 || covered < 200) console.warn(`${folder.name}/${key}: fewer than 200 pixels changed or covered`);
    if (regions > 3) console.warn(`${folder.name}/${key}: more than 3 regions, check model alignment`);
  }
  if (previews.length) {
    await sharp({ create: { width: columns * tileWidth, height: Math.ceil(previews.length / columns) * tileHeight, channels: 3, background: '#e8e8e8' } })
      .composite(previews).png().toFile(previewPath);
  } else await rm(previewPath, { force: true });
}
