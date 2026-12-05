// Quick screenshots for design review.
// Usage: node tools/shot.mjs <path> <outPrefix> [widths=1440,390] [--full] [--wait=ms] [--scroll=px]
import { chromium } from 'playwright';

const [path = '/', prefix = 'shot', widthArg = '1440,390', ...flags] = process.argv.slice(2);
const base = process.env.SHOT_BASE ?? 'http://localhost:5173';
const full = flags.includes('--full');
const wait = Number(flags.find((f) => f.startsWith('--wait='))?.split('=')[1] ?? 3200);
const scroll = Number(flags.find((f) => f.startsWith('--scroll='))?.split('=')[1] ?? 0);

const browser = await chromium.launch();
for (const w of widthArg.split(',').map(Number)) {
  const h = w < 768 ? 844 : w < 1200 ? 1024 : 900;
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: w < 768 ? 2 : 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(base + path, { waitUntil: 'networkidle' });
  if (full) {
    // Trigger scroll-based reveals before a full-page capture.
    // Scroll with the wheel, like a visitor, so scroll-triggered reveals play.
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < total; y += 350) {
      await page.mouse.wheel(0, 350);
      await page.waitForTimeout(90);
    }
    await page.waitForTimeout(1500);
    await page.evaluate(() => window.scrollTo(0, 0));
  }
  if (scroll) await page.evaluate((y) => window.scrollTo(0, y), scroll);
  await page.waitForTimeout(wait);
  const out = `${prefix}-${w}.png`;
  await page.screenshot({ path: out, fullPage: full });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  console.log(out, overflow > 0 ? `HORIZONTAL OVERFLOW ${overflow}px` : 'no overflow', errors.length ? `ERRORS: ${errors.join(' | ')}` : '');
  await page.close();
}
await browser.close();
