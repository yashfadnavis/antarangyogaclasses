// Scroll smoothness in a real (headed, GPU) Chromium window: wheel-scrolls a page and reports frame rate.
// Usage: node tools/scroll-perf.mjs <base-url> [route] [extra-css-to-inject]   (Git Bash: prefix MSYS_NO_PATHCONV=1)
import { chromium } from 'playwright';
const [base, route] = [process.argv[2], process.argv[3] ?? '/'];
const b = await chromium.launch({ headless: false, args: ['--window-position=0,0'] });
const p = await b.newPage({ viewport: { width: 1440, height: 860 } });
await p.goto(base + route, { waitUntil: 'networkidle' });
if (process.argv[4]) await p.addStyleTag({ content: process.argv[4] });
await p.waitForTimeout(1200);
await p.mouse.move(700, 450);
await p.evaluate(() => { window.__f = []; let l = performance.now(); const t = (n) => { window.__f.push(n - l); l = n; if (window.__r) requestAnimationFrame(t); }; window.__r = true; requestAnimationFrame(t); });
for (let i = 0; i < 90; i++) { await p.mouse.wheel(0, 100); await p.waitForTimeout(16); }
for (let i = 0; i < 40; i++) { await p.mouse.wheel(0, -150); await p.waitForTimeout(16); }
await p.waitForTimeout(200);
const f = await p.evaluate(() => { window.__r = false; return window.__f.slice(3); });
const gpu = await p.evaluate(() => { const c = document.createElement('canvas').getContext('webgl'); const d = c?.getExtension('WEBGL_debug_renderer_info'); return d ? c.getParameter(d.UNMASKED_RENDERER_WEBGL).slice(0, 50) : 'n/a'; });
await b.close();
f.sort((a, c) => a - c);
const avg = f.reduce((a, c) => a + c, 0) / f.length;
console.log(`${base.slice(-4)} ${route.padEnd(11)} fps ${Math.round(1000 / avg)}  p95 ${Math.round(f[Math.floor(f.length * 0.95)])}ms  >25ms ${Math.round((100 * f.filter((x) => x > 25).length) / f.length)}%  [${gpu}]`);
