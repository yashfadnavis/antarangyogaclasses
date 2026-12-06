// Frontend Police: automated inspection of every route at every required width.
// Usage: node tools/police-audit.mjs <pass-name> [--base=http://localhost:4300] [--shots=320,390,768,1440]
// Writes docs/qa/police/<pass>/report.json + screenshots. Admin screens need ADMIN_EMAIL/ADMIN_PASSWORD env.
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const args = process.argv.slice(2);
const pass = args.find((a) => !a.startsWith('--')) ?? 'pass-1';
const opt = (k, d) => args.find((a) => a.startsWith(`--${k}=`))?.split('=').slice(1).join('=') ?? d;
const BASE = opt('base', 'http://localhost:4300');
const SHOT_WIDTHS = opt('shots', '320,390,768,1440').split(',').map(Number);
const WIDTHS = [320, 360, 375, 390, 414, 430, 768, 820, 1024, 1280, 1366, 1440, 1600, 1920];
const ROUTES = ['/', '/our-story', '/programs', '/programs/foundations', '/studio', '/online', '/schedule', '/instructors', '/gallery', '/contact', '/faq', '/blog', '/blog/sample-article-how-to-prepare-for-your-first-class', '/privacy', '/terms', '/nope'];
const out = path.resolve('docs/qa/police', pass);
await mkdir(out, { recursive: true });

const browser = await chromium.launch();
const report = { pass, base: BASE, date: new Date().toISOString(), routes: {} };

async function inspect(page) {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const issues = { overflowX: document.documentElement.scrollWidth - vw, smallTargets: [], tinyText: [], blurryImages: [], offscreen: [], emptyLinks: [] };
    const visible = (el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.05 && !el.closest('[aria-hidden="true"], [hidden], .visually-hidden');
    };
    const label = (el) => `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0].slice(0, 30) : ''} "${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 30)}"`;
    for (const el of document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, [role=button]')) {
      if (!visible(el) || el.closest('.skip-link')) continue;
      const r = el.getBoundingClientRect();
      // Inline text links inside paragraphs are exempt (WCAG 2.5.8 exception); controls are not.
      const inline = el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.closest('p, li, dd, address, label');
      // A checkbox/radio inside its <label> gets the label's whole area as its target.
      const labelled = /^(checkbox|radio)$/.test(el.getAttribute('type') ?? '') && el.closest('label') && el.closest('label').getBoundingClientRect().height >= 24;
      if (labelled) continue;
      if (!inline && (r.height < 24 || r.width < 24)) issues.smallTargets.push(`${label(el)} ${Math.round(r.width)}x${Math.round(r.height)}`);
      if (el.tagName === 'A' && !(el.textContent || '').trim() && !el.getAttribute('aria-label') && !el.querySelector('img[alt]:not([alt=""]), svg title, .visually-hidden')) issues.emptyLinks.push(label(el));
      if (r.right > vw + 1 || r.left < -1) issues.offscreen.push(`${label(el)} ${Math.round(r.left)}..${Math.round(r.right)}`);
    }
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const seen = new Set();
    while (walker.nextNode()) {
      const el = walker.currentNode.parentElement;
      if (!el || seen.has(el) || !walker.currentNode.textContent.trim() || !visible(el)) continue;
      seen.add(el);
      const fs = parseFloat(getComputedStyle(el).fontSize);
      if (fs < 12) issues.tinyText.push(`${label(el)} ${fs}px`);
    }
    for (const img of document.querySelectorAll('img')) {
      if (!visible(img) || !img.complete || !img.naturalWidth) continue;
      const r = img.getBoundingClientRect();
      const need = r.width * devicePixelRatio;
      // naturalWidth is density-corrected for srcset; use the chosen file's real width (from its name) when known.
      const fileW = Number(img.currentSrc.match(/-(\d+)\.(?:avif|webp|jpe?g|png)(?:$|\?)/)?.[1] ?? img.naturalWidth);
      if (fileW < need * 0.75) issues.blurryImages.push(`${img.currentSrc.split('/').pop()} file ${fileW}px < needed ${Math.round(need)}px`);
    }
    for (const k of ['smallTargets', 'tinyText', 'blurryImages', 'offscreen', 'emptyLinks']) issues[k] = [...new Set(issues[k])].slice(0, 15);
    return issues;
  });
}

for (const width of WIDTHS) {
  const height = width < 768 ? 844 : width < 1200 ? 1024 : 900;
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: width < 768 ? 2 : 1, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 160)));
  page.on('console', (m) => m.type() === 'error' && !/status of 404/.test(m.text()) && errors.push(m.text().slice(0, 160)));
  for (const route of ROUTES) {
    errors.length = 0;
    const res = await page.goto(BASE + route, { waitUntil: 'networkidle' });
    await page.waitForTimeout(250);
    const issues = await inspect(page);
    const r = (report.routes[route] ??= {});
    r[width] = { status: res?.status(), ...issues, consoleErrors: [...errors] };
    if (SHOT_WIDTHS.includes(width)) {
      const name = `${route === '/' ? 'home' : route.slice(1).replace(/\//g, '_')}-${width}.png`;
      await page.screenshot({ path: path.join(out, name), fullPage: true });
    }
  }
  await ctx.close();
}

// Admin screens (logged in)
if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
  for (const width of [390, 1440]) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, deviceScaleFactor: width < 768 ? 2 : 1, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/admin`);
    await page.screenshot({ path: path.join(out, `admin-login-${width}.png`), fullPage: true });
    await page.getByLabel('Email').fill(process.env.ADMIN_EMAIL);
    await page.getByLabel('Password').fill(process.env.ADMIN_PASSWORD);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await page.getByRole('heading', { level: 1, name: 'Overview' }).waitFor();
    for (const [p, n] of [['/admin', 'admin-overview'], ['/admin/enquiries', 'admin-enquiries'], ['/admin/journal', 'admin-journal'], ['/admin/journal/new', 'admin-post-editor'], ['/admin/programs', 'admin-programs'], ['/admin/programs/new', 'admin-program-editor']]) {
      await page.goto(BASE + p, { waitUntil: 'networkidle' });
      await page.waitForTimeout(300);
      const issues = await inspect(page);
      (report.routes[p] ??= {})[width] = issues;
      await page.screenshot({ path: path.join(out, `${n}-${width}.png`), fullPage: true });
    }
    await ctx.close();
  }
}
await browser.close();
await writeFile(path.join(out, 'report.json'), JSON.stringify(report, null, 2));

// Console summary: aggregate per issue type across widths.
let total = 0;
for (const [route, byWidth] of Object.entries(report.routes)) {
  const agg = {};
  for (const [w, r] of Object.entries(byWidth)) {
    if (r.overflowX > 0) (agg.overflowX ??= []).push(`${w}:${r.overflowX}px`);
    for (const k of ['smallTargets', 'tinyText', 'blurryImages', 'offscreen', 'emptyLinks', 'consoleErrors']) for (const item of r[k] ?? []) (agg[k] ??= new Map()).set(item.replace(/ \d+x\d+$| \d+(\.\d+)?px$/, ''), [...((agg[k].get?.(item.replace(/ \d+x\d+$| \d+(\.\d+)?px$/, '')) ?? [])), w]);
  }
  const lines = Object.entries(agg).flatMap(([k, v]) => (v instanceof Map ? [...v].map(([item, ws]) => `  ${k}: ${item} @ ${ws.length > 4 ? `${ws.length} widths` : ws.join(',')}`) : [`  ${k}: ${v.join(' ')}`]));
  total += lines.length;
  if (lines.length) console.log(`${route}\n${lines.join('\n')}`);
}
console.log(`\n${total} distinct findings. Report: ${path.relative(process.cwd(), out)}/report.json`);
