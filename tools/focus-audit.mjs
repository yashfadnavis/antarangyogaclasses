// Tabs through /contact and reports focus stops without a visible indicator. Usage: node tools/focus-audit.mjs <screenshot.png>
import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://localhost:4300/contact', { waitUntil: 'networkidle' });
const report = [];
for (let i = 0; i < 40; i++) {
  await p.keyboard.press('Tab');
  await p.waitForTimeout(320);
  const r = await p.evaluate(() => {
    const el = document.activeElement; if (!el || el === document.body) return null;
    const s = getComputedStyle(el); const box = el.getBoundingClientRect();
    const ring = s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 1 || s.boxShadow !== 'none';
    return { el: `${el.tagName.toLowerCase()} ${(el.getAttribute('aria-label') || el.textContent || el.getAttribute('name') || '').trim().slice(0, 28)}`, ring, visible: box.width > 0 && box.height > 0 };
  });
  if (r) report.push(r);
}
const bad = report.filter((r) => !r.ring || !r.visible);
console.log(`tabbed ${report.length} stops; without visible focus indicator: ${bad.length}`);
for (const x of bad) console.log('  ', x.el, x.ring ? '' : '(no ring)', x.visible ? '' : '(not visible)');
await p.screenshot({ path: process.argv[2] });
await b.close();
