// Loads production routes in a real browser and reports CSP violations / console errors.
// Usage: node tools/check-csp.mjs [base=http://localhost:4100]
import { chromium } from 'playwright';

const base = process.argv[2] ?? 'http://localhost:4100';
const routes = ['/', '/our-story', '/programs', '/studio', '/online', '/schedule', '/contact', '/faq', '/gallery'];
const browser = await chromium.launch();
const page = await browser.newPage();
const problems = [];
page.on('console', (m) => m.type() === 'error' && problems.push(`${page.url()}: ${m.text().slice(0, 200)}`));
page.on('pageerror', (e) => problems.push(`${page.url()}: ${e.message}`));
for (const r of routes) {
  await page.goto(base + r, { waitUntil: 'networkidle' });
  const motion = await page.evaluate(() => document.documentElement.classList.contains('js-motion'));
  console.log(`${r.padEnd(12)} inline motion script ran: ${motion}`);
}
await browser.close();
console.log(problems.length ? `PROBLEMS:\n${problems.join('\n')}` : 'no CSP violations or console errors');
process.exit(problems.length ? 1 : 0);
