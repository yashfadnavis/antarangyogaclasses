// Prerenders every reachable route of the built client into static HTML for crawlers and fast first paint,
// then writes robots.txt and (when ANTARANG_SITE_URL is set) sitemap.xml.
// Usage (after `npm -w client run build`): node tools/prerender.mjs
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'client', 'dist');
if (!existsSync(path.join(dist, 'index.html'))) {
  console.error('client/dist not found. Run `npm -w client run build` first.');
  process.exit(1);
}

// Site URL: env first, then client/.env.production if present.
function readSiteUrl() {
  if (process.env.ANTARANG_SITE_URL) return process.env.ANTARANG_SITE_URL;
  for (const f of ['.env.production.local', '.env.production', '.env']) {
    const p = path.join(root, 'client', f);
    if (!existsSync(p)) continue;
    const m = readFileSync(p, 'utf8').match(/^ANTARANG_SITE_URL=(.+)$/m);
    if (m) return m[1].trim();
  }
  return '';
}
const SITE_URL = readSiteUrl().replace(/\/$/, '');

const shell = await readFile(path.join(dist, 'index.html'), 'utf8');
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png', '.xml': 'application/xml', '.txt': 'text/plain' };

// Minimal static server: real files, otherwise the untouched SPA shell.
const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname.startsWith('/api/')) {
    res.writeHead(503, { 'Content-Type': 'application/json' }).end('{"error":"prerender"}');
    return;
  }
  const file = path.join(dist, decodeURIComponent(url.pathname));
  try {
    if (file.startsWith(dist) && (await stat(file)).isFile()) {
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
      res.end(await readFile(file));
      return;
    }
  } catch {}
  res.writeHead(200, { 'Content-Type': 'text/html' }).end(shell);
});
await new Promise((r) => server.listen(4319, r));
const BASE = 'http://localhost:4319';

const browser = await chromium.launch();
const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

async function render(route) {
  await page.goto(BASE + route, { waitUntil: 'networkidle' });
  await page.locator('main h1').first().waitFor({ timeout: 15000 });
  await page.evaluate(() => {
    document.documentElement.removeAttribute('class'); // runtime classes are re-applied by the inline script
    document.querySelectorAll('[style*="opacity"], [style*="transform"], [style*="clip-path"]').forEach((el) => {
      el.style.removeProperty('opacity');
      el.style.removeProperty('transform');
      el.style.removeProperty('translate');
      el.style.removeProperty('clip-path');
      if (!el.getAttribute('style')) el.removeAttribute('style');
    });
  });
  // Vite's preload helper writes absolute URLs for route chunks and CSS; make them same-origin paths.
  const html = ('<!doctype html>\n' + (await page.evaluate(() => document.documentElement.outerHTML))).replaceAll(BASE, '');
  if (/localhost:\d+/.test(html)) throw new Error(`${route}: prerendered HTML still references a local origin`);
  const noindex = await page.locator('meta[name="robots"][content*="noindex"]').count();
  const links = await page.locator('a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  return { html, noindex: noindex > 0, links };
}

const seen = new Set(['/']);
const queue = ['/'];
const indexable = [];
while (queue.length) {
  const route = queue.shift();
  const { html, noindex, links } = await render(route);
  // /studio -> studio.html (served without a trailing-slash redirect)
  const out = route === '/' ? path.join(dist, 'index.html') : path.join(dist, `${route.slice(1)}.html`);
  await mkdir(path.dirname(out), { recursive: true });
  await writeFile(out, html);
  if (!noindex) indexable.push(route);
  console.log(`prerendered ${route}${noindex ? ' (noindex)' : ''}`);
  for (const href of links) {
    const clean = href.split('#')[0].split('?')[0].replace(/\/$/, '') || '/';
    if (!seen.has(clean) && !/\.(pdf|jpg|png|svg)$/.test(clean)) {
      seen.add(clean);
      queue.push(clean);
    }
  }
}

// 404 page, served by the API server with a 404 status for unknown URLs.
const nf = await render('/__not-found__');
await writeFile(path.join(dist, '404.html'), nf.html);
console.log('prerendered 404.html');

await browser.close();
server.close();

const robots = ['User-agent: *', 'Allow: /', 'Disallow: /api/', ...(SITE_URL ? ['', `Sitemap: ${SITE_URL}/sitemap.xml`] : [])].join('\n') + '\n';
await writeFile(path.join(dist, 'robots.txt'), robots);

if (SITE_URL) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = indexable
    .sort()
    .map((r) => `  <url><loc>${SITE_URL}${r === '/' ? '/' : r}</loc><lastmod>${today}</lastmod></url>`)
    .join('\n');
  await writeFile(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
  console.log(`sitemap.xml: ${indexable.length} URLs`);
} else {
  console.warn('ANTARANG_SITE_URL is not set: skipped sitemap.xml and canonical URLs. Set it before the production build.');
}

if (errors.length) {
  console.error('Page errors during prerender:\n' + errors.join('\n'));
  process.exit(1);
}
