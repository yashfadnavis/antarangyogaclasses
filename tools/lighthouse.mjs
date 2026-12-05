// Runs Lighthouse (mobile + desktop) against a running production build and writes JSON + a summary.
// Usage: node tools/lighthouse.mjs [base=http://localhost:4100] [routes=/,/programs,/contact]
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = process.argv[2] ?? 'http://localhost:4100';
const routes = (process.argv[3] ?? '/,/programs,/online,/contact').split(',');
const out = path.join(root, 'docs', 'qa', 'lighthouse');
await mkdir(out, { recursive: true });

const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless=new', '--no-sandbox'] });
const rows = [];
try {
  for (const formFactor of ['mobile', 'desktop']) {
    for (const route of routes) {
      const config = {
        extends: 'lighthouse:default',
        settings:
          formFactor === 'desktop'
            ? { formFactor: 'desktop', screenEmulation: { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false }, throttling: { rttMs: 40, throughputKbps: 10240, cpuSlowdownMultiplier: 1 } }
            : process.env.LH_APPLIED ? { formFactor: 'mobile', throttlingMethod: 'devtools' } : { formFactor: 'mobile' },
      };
      const r = await lighthouse(base + route, { port: chrome.port, output: 'json', logLevel: 'error' }, config);
      const lhr = r.lhr;
      const score = (k) => Math.round((lhr.categories[k]?.score ?? 0) * 100);
      const a = lhr.audits;
      const row = {
        formFactor,
        route,
        performance: score('performance'),
        accessibility: score('accessibility'),
        bestPractices: score('best-practices'),
        seo: score('seo'),
        lcp: a['largest-contentful-paint']?.displayValue,
        cls: a['cumulative-layout-shift']?.displayValue,
        tbt: a['total-blocking-time']?.displayValue,
        fcp: a['first-contentful-paint']?.displayValue,
      };
      const lcpEl = a['largest-contentful-paint-element']?.details?.items?.[0]?.items?.[0]?.node?.snippet;
      const phases = a['lcp-breakdown-insight']?.details?.items?.[0]?.items ?? a['largest-contentful-paint-element']?.details?.items?.[1]?.items ?? [];
      row.lcpElement = lcpEl;
      row.lcpPhases = phases.map((p) => `${p.subpart ?? p.phase ?? p.label}: ${Math.round(p.duration ?? p.timing ?? 0)}ms`).join(', ');
      rows.push(row);
      const failing = Object.values(a)
        .filter((x) => x.score !== null && x.score < 0.9 && x.scoreDisplayMode !== 'informative' && x.scoreDisplayMode !== 'notApplicable' && x.scoreDisplayMode !== 'manual')
        .map((x) => `${x.id} (${x.score}) ${x.displayValue ?? ''}`);
      await writeFile(path.join(out, `${formFactor}${route === '/' ? '-home' : route.replace(/\//g, '-')}.json`), JSON.stringify({ row, failing }, null, 2));
      console.log(`${formFactor.padEnd(7)} ${route.padEnd(10)} P${row.performance} A${row.accessibility} BP${row.bestPractices} SEO${row.seo} LCP ${row.lcp} CLS ${row.cls} TBT ${row.tbt}`);
      if (failing.length) console.log('   below 0.9: ' + failing.join(' | '));
      if (row.lcpElement) console.log('   LCP element: ' + row.lcpElement + ' | ' + row.lcpPhases);
    }
  }
} finally {
  await chrome.kill();
}
await writeFile(path.join(out, 'summary.json'), JSON.stringify(rows, null, 2));
