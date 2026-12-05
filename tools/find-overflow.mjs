// Lists elements wider than the viewport. Usage: node tools/find-overflow.mjs <path> [width]
import { chromium } from 'playwright';
const [path = '/', width = '360'] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: Number(width), height: 800 } });
await p.goto(`http://localhost:5173${path}`, { waitUntil: 'networkidle' });
await p.waitForTimeout(1500);
const res = await p.evaluate(() => {
  const vw = document.documentElement.clientWidth;
  return [...document.querySelectorAll('body *')]
    .map((e) => ({ e, r: e.getBoundingClientRect() }))
    .filter(({ r }) => r.right > vw + 0.5 && r.width > 0)
    .slice(0, 15)
    .map(({ e, r }) => `${[e.parentElement?.parentElement?.className, e.parentElement?.className].map((c) => String(c).slice(0, 40)).join(" > ")} >> ${e.tagName.toLowerCase()}.${String(e.className).slice(0, 50)} right=${r.right.toFixed(1)} (vw ${vw}) text="${(e.textContent || '').trim().slice(0, 30)}"`);
});
console.log(res.join('\n') || 'none');
await b.close();
