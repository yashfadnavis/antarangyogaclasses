// Downloads selected CC0 / public-domain photos (Openverse), crops them to their design slot,
// applies one consistent grade, and writes AVIF/WebP/JPEG at responsive widths.
// Output: client/public/images/<slot>-<w>.<ext> + client/src/content/images.generated.json (src, credits).
// Usage: node tools/optimize-images.mjs <candidates.json> [--only=slot1,slot2] [--select=selection.json]
//   --select replaces the built-in SELECTION with { slot: { i, ratio, position } } read from a file.
import sharp from 'sharp';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const candidatesFile = process.argv[2];
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',');
if (!candidatesFile) throw new Error('Pass the candidates.json produced by tools/find-images.mjs');
const candidates = JSON.parse(await readFile(candidatesFile, 'utf8'));

/**
 * Slot -> candidate index (from the contact sheet) + crop ratio (w/h) + focal hint.
 * Instructor portraits are intentionally absent: stock photos must never stand in for the real teacher.
 */
const selectFile = process.argv.find((a) => a.startsWith('--select='))?.slice(9);
const BUILT_IN = {
  hero: { i: 2, ratio: 4 / 5, position: 'attention' },
  intro: { i: 22, ratio: 4 / 5, position: 'centre' },
  studio: { i: 61, ratio: 3 / 4, position: 'west' },
  online: { i: 82, ratio: 1, position: 'centre' },
  approach: { i: 66, ratio: 3 / 4, position: 'attention' },
  'atmos-1': { i: 89, ratio: 3 / 4, position: 'east' },
  'atmos-2': { i: 41, ratio: 4 / 5, position: 'attention' },
  'atmos-3': { i: 90, ratio: 1, position: 'centre' },
  'atmos-4': { i: 83, ratio: 16 / 10, position: 'centre' },
  'program-foundations': { i: 42, ratio: 4 / 5, position: 'attention' },
  'program-hatha': { i: 86, ratio: 4 / 5, position: 'attention' },
  'program-vinyasa': { i: 19, ratio: 4 / 5, position: 'east' },
  'program-pranayama': { i: 37, ratio: 4 / 5, position: 'centre' },
  'program-private': { i: 46, ratio: 4 / 5, position: 'attention' },
  'gallery-1': { i: 34, ratio: 3 / 4, position: 'attention' },
  'gallery-2': { i: 85, ratio: 16 / 10, position: 'centre' },
  'gallery-3': { i: 72, ratio: 1, position: 'attention' },
  'gallery-4': { i: 35, ratio: 3 / 4, position: 'centre' },
  'gallery-5': { i: 59, ratio: 1, position: 'centre' },
  'gallery-6': { i: 4, ratio: 16 / 10, position: 'attention' },
  'gallery-7': { i: 67, ratio: 3 / 4, position: 'attention' },
  'gallery-8': { i: 33, ratio: 1, position: 'attention' },
};

const SELECTION = selectFile ? JSON.parse(await readFile(selectFile, 'utf8')) : BUILT_IN;

const WIDTHS = [480, 800, 1200, 1800];
const rawDir = path.join(root, 'tools', '.image-cache'); // git-ignored originals
const outDir = path.join(root, 'client', 'public', 'images');
await mkdir(rawDir, { recursive: true });
await mkdir(outDir, { recursive: true });

const manifestPath = path.join(root, 'client', 'src', 'content', 'images.generated.json');
const manifest = existsSync(manifestPath) ? JSON.parse(await readFile(manifestPath, 'utf8')) : {};

for (const [slot, sel] of Object.entries(SELECTION)) {
  if (only && !only.includes(slot)) continue;
  const c = candidates[sel.i];
  if (!c) throw new Error(`No candidate #${sel.i} for ${slot}`);
  if (!['cc0', 'pdm'].includes(c.license)) throw new Error(`${slot}: licence ${c.license} is not CC0/public domain`);

  const raw = path.join(rawDir, `${c.id}.img`);
  if (!existsSync(raw)) {
    const res = await fetch(c.url, { headers: { 'User-Agent': 'SiteBuild/1.0 (image pipeline)' }, redirect: 'follow' });
    if (!res.ok) {
      console.warn(`SKIP ${slot}: download failed (${res.status}) ${c.url}`);
      continue;
    }
    const type = res.headers.get('content-type') ?? '';
    if (!type.startsWith('image/')) {
      console.warn(`SKIP ${slot}: not an image (${type})`);
      continue;
    }
    await writeFile(raw, Buffer.from(await res.arrayBuffer()));
  }

  const meta = await sharp(raw).metadata();
  // Crop box at the slot ratio, as large as the source allows.
  let w = meta.width;
  let h = Math.round(w / sel.ratio);
  if (h > meta.height) {
    h = meta.height;
    w = Math.round(h * sel.ratio);
  }
  const base = sharp(raw, { limitInputPixels: 80_000_000 })
    .rotate()
    .resize({ width: w, height: h, fit: 'cover', position: sel.position })
    // One house grade: slightly warmer, softer saturation, lifted shadows.
    .modulate({ saturation: 0.86, brightness: 1.02 })
    .recomb([
      [1.03, 0.02, 0],
      [0, 1.0, 0],
      [0, 0.02, 0.95],
    ])
    .linear(0.94, 10);
  const graded = await base.toBuffer();

  const widths = WIDTHS.filter((x) => x <= w);
  // Always emit the smallest standard width (Picture's srcset relies on it), upscaling a few pixels if needed.
  if (!widths.length) widths.push(WIDTHS[0]);
  for (const width of widths) {
    const img = sharp(graded).resize({ width });
    const name = path.join(outDir, `${slot}-${width}`);
    await img.clone().avif({ quality: 52, effort: 5 }).toFile(`${name}.avif`);
    await img.clone().webp({ quality: 72 }).toFile(`${name}.webp`);
    await img.clone().jpeg({ quality: 76, mozjpeg: true, progressive: true }).toFile(`${name}.jpg`);
  }
  manifest[slot] = {
    src: `/images/${slot}`,
    maxWidth: Math.max(...widths),
    owned: false,
    credit: `${c.title || 'Photo'}${c.creator ? ` by ${c.creator}` : ''}, via ${c.source} (${c.license.toUpperCase()})`,
    license: c.license,
    licenseUrl: c.license_url,
    sourceUrl: c.landing,
  };
  console.log(`ok ${slot} <- #${sel.i} ${c.source} ${c.license} ${meta.width}x${meta.height} -> ${w}x${h} [${widths.join(',')}]`);
}

await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log(`manifest: ${Object.keys(manifest).length} slots -> ${path.relative(root, manifestPath)}`);
