// Searches Openverse (public API) for CC0 / public-domain photos and renders a contact sheet.
// Usage: node find-images.mjs <outDir> ["query one,query two"]
import { chromium } from 'playwright';
import { writeFile, mkdir } from 'node:fs/promises';

const out = process.argv[2];
await mkdir(out, { recursive: true });

const QUERIES = process.argv[3] ? process.argv[3].split(',').map((q) => q.trim()) : [
  'yoga pose', 'yoga woman meditation', 'yoga man', 'yoga class group', 'yoga mat', 'meditation hands',
  'yoga stretching', 'yoga outdoor morning', 'pranayama breathing', 'yoga studio', 'yoga at home laptop',
  'indian courtyard', 'jharokha window', 'stone arch india', 'jaali shadow', 'indian woman meditating',
  'tree pose', 'warrior pose', 'yoga sunrise', 'incense', 'monstera leaf shadow', 'linen texture',
];

const UA = 'SiteBuild/1.0 (image research)';
const seen = new Map();
for (const q of QUERIES) {
  const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&license=cc0,pdm&page_size=20&category=photograph&mature=false`;
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) { console.log('FAIL', q, res.status); continue; }
  const j = await res.json();
  for (const r of j.results ?? []) {
    if (seen.has(r.id) || (r.width && r.width < 1200)) continue;
    seen.set(r.id, { q, id: r.id, title: r.title, url: r.url, thumb: r.thumbnail, w: r.width, h: r.height, license: r.license, license_url: r.license_url, source: r.source, creator: r.creator, landing: r.foreign_landing_url });
  }
  await new Promise((r) => setTimeout(r, 1200)); // stay well under anonymous rate limits
}
const items = [...seen.values()];
await writeFile(`${out}/candidates.json`, JSON.stringify(items, null, 2));
console.log('candidates', items.length);

const html = `<body style="margin:0;font:11px sans-serif;display:grid;grid-template-columns:repeat(8,1fr);gap:4px;padding:4px">${items
  .map((it, i) => `<div><img src="${it.thumb}" style="width:100%;height:150px;object-fit:cover;display:block"><b>${i}</b> ${it.w}x${it.h} ${it.source}<br>${(it.title || '').slice(0, 40)}</div>`)
  .join('')}</body>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
await p.setContent(html, { waitUntil: 'networkidle', timeout: 120000 }).catch(() => {});
await p.waitForTimeout(3000);
const total = await p.evaluate(() => document.body.scrollHeight);
const pageH = 2400;
for (let y = 0, n = 0; y < total; y += pageH, n++) {
  await p.screenshot({ path: `${out}/sheet-${n}.jpg`, type: 'jpeg', quality: 70, clip: { x: 0, y, width: 1600, height: Math.min(pageH, total - y) }, fullPage: true });
}
await b.close();
