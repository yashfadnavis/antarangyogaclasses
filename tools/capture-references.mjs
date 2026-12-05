// Captures reference-site screenshots for docs/research.
// Usage: node capture-references.mjs
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const OUT = path.resolve('../docs/research/screenshots');
const TEXT_OUT = path.resolve('../docs/research/text');

const SITES = [
  ['01-innsaei', 'https://innsaei.studio/en'],
  ['02-yogaoffeast', 'https://www.yogaoffeast.com/'],
  ['03-boheme', 'https://bohemeyogala.com/'],
  ['04-oneyoga', 'https://www.oneyoga.at/'],
  ['05-yogamaya', 'https://yogamaya.com/'],
  ['06-yogabarn', 'https://theyogabarn.com/'],
  ['07-colorlib', 'https://colorlib.com/wp/yoga-studio-website-examples/'],
  ['08-websiteunpacked', 'https://websiteunpacked.com/yoga-studio-website-design'],
  ['09-wildberry', 'https://www.wildberry.studio/blog/best-yoga-websites-design-inspiration'],
  ['10-webflow', 'https://webflow.com/made-in-webflow/yoga-studio'],
];

const VIEWPORTS = {
  desktop: { width: 1440, height: 900, isMobile: false },
  mobile: { width: 390, height: 844, isMobile: true, deviceScaleFactor: 2 },
};

const MAX_HEIGHT = 9000; // keep full-page captures a reviewable size

async function autoScroll(page) {
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.8;
    for (let y = 0; y < Math.min(document.body.scrollHeight, 9000); y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 250));
    }
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 600));
  });
}

await mkdir(OUT, { recursive: true });
await mkdir(TEXT_OUT, { recursive: true });
const browser = await chromium.launch();
const log = [];

for (const [name, url] of SITES) {
  for (const [vpName, vp] of Object.entries(VIEWPORTS)) {
    const ctx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      isMobile: vp.isMobile,
      deviceScaleFactor: vp.deviceScaleFactor ?? 1,
      userAgent: vp.isMobile
        ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
        : undefined,
    });
    const page = await ctx.newPage();
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
      await page.waitForTimeout(3500);
      await page.keyboard.press('Escape').catch(() => {}); // close promo modals
      await page.screenshot({ path: `${OUT}/${name}-${vpName}-hero.jpg`, type: 'jpeg', quality: 80 });
      await autoScroll(page);
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      await page.screenshot({
        path: `${OUT}/${name}-${vpName}-full.jpg`,
        type: 'jpeg',
        quality: 70,
        fullPage: h <= MAX_HEIGHT,
        clip: h > MAX_HEIGHT ? { x: 0, y: 0, width: vp.width, height: MAX_HEIGHT } : undefined,
      });
      if (vpName === 'desktop') {
        const text = await page.evaluate(() => document.body.innerText);
        await writeFile(`${TEXT_OUT}/${name}.txt`, `${url}\n\n${text.slice(0, 40000)}`);
      }
      log.push(`OK   ${name} ${vpName} (page height ${h}px)`);
    } catch (e) {
      log.push(`FAIL ${name} ${vpName}: ${e.message.split('\n')[0]}`);
    }
    await ctx.close();
  }
}
await browser.close();
await writeFile(path.resolve('../docs/research/capture-log.txt'), log.join('\n') + '\n');
console.log(log.join('\n'));
