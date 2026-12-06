// Renders the 1200x630 social share image from the real brand assets.
// Usage: node tools/make-og-image.mjs
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { readTheme } from './theme.mjs';

const t = readTheme();

const logo = readFileSync('client/src/assets/brand/antarang-logo.svg', 'utf8').replace('<svg', '<svg style="width:520px;height:auto;color:${t.onBrand}"');
const font = readFileSync('node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-300-normal.woff2').toString('base64');
let spiral = '';
for (let i = 0; i <= 260; i++) {
  const t = i / 260, r = 8 + 290 * Math.pow(1 - t, 1.15), a = 2.6 + t * 3.6 * Math.PI * 2;
  spiral += `${i ? 'L' : 'M'}${(900 + r * Math.cos(a) * 1.04).toFixed(1)} ${(315 + r * Math.sin(a) * 0.96).toFixed(1)}`;
}
const html = `<html><head><style>@font-face{font-family:C;src:url(data:font/woff2;base64,${font})}body{margin:0}</style></head>
<body><div style="width:1200px;height:630px;position:relative;overflow:hidden;background:radial-gradient(70% 90% at 80% 40%,${t.brandLight}66,transparent 65%),${t.brand};font-family:C,serif">
<svg width="1200" height="630" style="position:absolute;inset:0"><path d="${spiral}" fill="none" stroke="${t.accentGlow}" stroke-opacity=".55" stroke-width="1.4"/></svg>
<div style="position:absolute;left:84px;top:150px">${logo}</div>
<div style="position:absolute;left:84px;top:330px;color:${t.onBrand};font-size:64px;line-height:1;font-weight:300">Top Rated Yoga Classes in Bhopal</div>
<div style="position:absolute;left:88px;top:452px;color:${t.onBrand};font:26px system-ui,sans-serif">Studio · Personal trainer at home · Online</div>
</div></body></html>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.setContent(html);
await p.waitForTimeout(300);
const png = await p.screenshot();
await b.close();
await sharp(png).jpeg({ quality: 86, mozjpeg: true }).toFile('client/public/og-image.jpg');
console.log('client/public/og-image.jpg written');
