// Visual QA sweep: every route at every test width, full page, into docs/qa/<round>/.
// Also writes viewport-sized slices for close review when --slices is passed.
// Usage: node tools/screenshot-sweep.mjs <round-name> [--base=http://localhost:5173] [--routes=/,/studio] [--widths=390,1440] [--slices]
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const round = args.find((a) => !a.startsWith('--')) ?? 'round-1';
const opt = (k, d) => args.find((a) => a.startsWith(`--${k}=`))?.split('=').slice(1).join('=') ?? d;
const BASE = opt('base', 'http://localhost:5173');
const ROUTES = opt('routes', '/,/our-story,/programs,/programs/foundations,/studio,/online,/schedule,/instructors,/gallery,/contact,/faq,/privacy,/does-not-exist').split(',');
const WIDTHS = opt('widths', '360,375,390,430,768,1024,1280,1440,1920').split(',').map(Number);
const slices = args.includes('--slices');
const out = path.join(root, 'docs', 'qa', round);
await mkdir(out, { recursive: true });

const browser = await chromium.launch();
const report = [];
for (const width of WIDTHS) {
  const height = width < 768 ? 844 : width < 1200 ? 1024 : 900;
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  for (const route of ROUTES) {
    const name = `${route === '/' ? 'home' : route.slice(1).replace(/\//g, '_')}-${width}`;
    await page.goto(BASE + route, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2200);
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    // Scroll like a visitor so reveals play, collecting slices on the way.
    let i = 0;
    for (let y = 0; y < total; y += height) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
      await page.mouse.wheel(0, 1);
      await page.waitForTimeout(slices ? 1500 : 250);
      if (slices) await page.screenshot({ path: path.join(out, `${name}-s${String(i++).padStart(2, '0')}.png`) });
    }
    await page.waitForTimeout(1200);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(out, `${name}.png`), fullPage: true, type: 'png' });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    report.push(`${name}: ${overflow > 0 ? `OVERFLOW ${overflow}px` : 'ok'}`);
  }
  await ctx.close();
}
await browser.close();
console.log(report.filter((r) => r.includes('OVERFLOW')).join('\n') || `all ${report.length} captures without horizontal overflow`);
console.log(`saved to ${out}`);
