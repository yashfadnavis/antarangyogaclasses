// Renders SVG files side by side for visual inspection. Usage: node render-svg.mjs out.png a.svg b.svg ...
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const [out, ...files] = process.argv.slice(2);
const html = `<body style="margin:0;background:#F6F2EA;padding:24px;display:grid;gap:24px;color:#1D6C78">${files
  .map((f) => `<div style="border:1px dashed #aaa;padding:8px"><div style="font:12px sans-serif">${f}</div><div style="width:900px">${readFileSync(f, 'utf8').replace('<svg', '<svg style="width:100%;height:auto;display:block"')}</div></div>`)
  .join('')}<div style="background:#0F3A3F;color:#F6F2EA;padding:16px;width:400px">${readFileSync(files[0], 'utf8').replace('<svg', '<svg style="width:100%;height:auto"')}</div></body>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1000, height: 800 } });
await p.setContent(html);
await p.screenshot({ path: out, fullPage: true });
await b.close();
