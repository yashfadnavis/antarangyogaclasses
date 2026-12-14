// Turns the owner's own photographs (Gallery/ folder, not committed) into responsive image sets.
// Output: client/public/images/<slot>-<w>.{avif,webp,jpg} + entries in client/src/content/images.generated.json
// marked owned: true. Stock entries that are no longer referenced are removed from the manifest and disk.
//
// Usage: node tools/import-real-photos.mjs [--only=slot1,slot2] [--prune]
//   Selection lives in tools/real-photos.json: { slot: { file, ratio?, position?, crop?, alt?, maxWidth? } }
//   ratio: width/height of the crop, or "source" to keep the full frame.
//   crop: { t, r, b, l } fractions trimmed off each edge first (removes phone UI, GPS stamps).
//   alt: only for slots not defined in content/images.ts (gallery and hero slides).
import sharp from 'sharp';
import { readFile, writeFile, readdir, unlink } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',');
const prune = process.argv.includes('--prune');
const srcDir = path.join(root, 'Gallery');
const outDir = path.join(root, 'client', 'public', 'images');
const manifestPath = path.join(root, 'client', 'src', 'content', 'images.generated.json');

const selection = JSON.parse(await readFile(path.join(root, 'tools', 'real-photos.json'), 'utf8'));
const manifest = existsSync(manifestPath) ? JSON.parse(await readFile(manifestPath, 'utf8')) : {};
const WIDTHS = [480, 800, 1200, 1800];

for (const [slot, sel] of Object.entries(selection)) {
  if (slot.startsWith('$')) continue;
  if (only && !only.includes(slot)) continue;
  const file = path.join(srcDir, sel.file);
  if (!existsSync(file)) throw new Error(`${slot}: missing ${sel.file}`);

  // Apply EXIF orientation first so crops are in display space.
  const upright = await sharp(file).rotate().toBuffer({ resolveWithObject: true });
  let { width: W, height: H } = upright.info;
  const c = { t: 0, r: 0, b: 0, l: 0, ...(sel.crop ?? {}) };
  const box = {
    left: Math.round(W * c.l),
    top: Math.round(H * c.t),
    width: Math.round(W * (1 - c.l - c.r)),
    height: Math.round(H * (1 - c.t - c.b)),
  };
  const trimmed = await sharp(upright.data).extract(box).toBuffer();
  W = box.width;
  H = box.height;

  const ratio = sel.ratio === 'source' || !sel.ratio ? W / H : sel.ratio;
  let w = W;
  let h = Math.round(w / ratio);
  if (h > H) {
    h = H;
    w = Math.round(h * ratio);
  }
  const graded = await sharp(trimmed)
    .resize({ width: w, height: h, fit: 'cover', position: sel.position ?? 'attention' })
    // Phone photos: gentle lift and a touch of warmth so the set reads as one family.
    .modulate({ saturation: 0.95, brightness: 1.03 })
    .linear(0.97, 6)
    .sharpen({ sigma: 0.6 })
    .toBuffer();

  const cap = sel.maxWidth ?? 1800;
  const widths = WIDTHS.filter((x) => x <= Math.min(w, cap));
  if (!widths.length) widths.push(WIDTHS[0]);
  for (const width of widths) {
    const img = sharp(graded).resize({ width });
    const name = path.join(outDir, `${slot}-${width}`);
    await img.clone().avif({ quality: slot.startsWith('banner') ? 64 : 50, effort: 5 }).toFile(`${name}.avif`);
    await img.clone().webp({ quality: slot.startsWith('banner') ? 84 : 74 }).toFile(`${name}.webp`);
    await img.clone().jpeg({ quality: slot.startsWith('banner') ? 86 : 78, mozjpeg: true, progressive: true }).toFile(`${name}.jpg`);
  }
  manifest[slot] = {
    src: `/images/${slot}`,
    maxWidth: Math.max(...widths),
    owned: true,
    credit: 'Antarang Yoga Classes',
    ratio: Number((w / h).toFixed(4)),
    ...(sel.alt ? { alt: sel.alt } : {}),
    ...(sel.category ? { category: sel.category } : {}),
  };
  console.log(`ok ${slot} <- ${sel.file} ${W}x${H} -> ${w}x${h} [${widths.join(',')}]`);
}

if (prune) {
  // Drop every slot that is not one of the owner's photos, and delete its files.
  for (const slot of Object.keys(manifest)) {
    if (!selection[slot]) delete manifest[slot];
  }
  const keep = new Set(Object.keys(manifest));
  for (const f of await readdir(outDir)) {
    const m = f.match(/^(.+)-\d+\.(avif|webp|jpg)$/);
    if (m && !keep.has(m[1])) {
      await unlink(path.join(outDir, f));
      console.log(`removed ${f}`);
    }
  }
}

await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log(`manifest: ${Object.keys(manifest).length} slots`);
