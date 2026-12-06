// Logs layout shifts (with sources) for one route under 4x CPU throttling. Usage: node tools/cls-audit.mjs <route>
import { chromium } from 'playwright';
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 412, height: 823 }, deviceScaleFactor: 2 });
const p = await ctx.newPage();
const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await p.addInitScript(() => { window.__ls = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__ls.push({ v: e.value.toFixed(4), t: Math.round(e.startTime), src: e.sources.map((s) => `${s.node?.nodeName}.${s.node?.className?.toString().slice(0, 40)} ${s.previousRect.y}->${s.currentRect.y} h${s.previousRect.height}->${s.currentRect.height}`) }); }).observe({ type: 'layout-shift', buffered: true }); });
await p.goto('http://localhost:4300/' + (process.argv[2] ?? 'blog'), { waitUntil: 'networkidle' });
await p.waitForTimeout(1500);
console.log(JSON.stringify(await p.evaluate(() => window.__ls), null, 1));
await b.close();
