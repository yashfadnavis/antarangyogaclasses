// After `vite build` + `vite build --ssr`: move the HTML template out of the static output so that
// every page request reaches api/render.ts (a static index.html would otherwise be served for "/").
import { rename, access, writeFile, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const from = path.join(root, 'client', 'dist', 'index.html');
const to = path.join(root, 'client', 'dist-server', 'template.html');
await access(path.join(root, 'client', 'dist-server', 'entry-server.js'));
await rename(from, to);
// dist-server is ESM regardless of the root package type.
await writeFile(path.join(root, 'client', 'dist-server', 'package.json'), '{ "type": "module" }\n');
console.log('template.html moved to client/dist-server/ (pages are server-rendered by api/render.ts)');

// Route -> assets of its lazy page chunk, so api/render.ts can link page CSS in <head> (prevents layout shift).
const PAGES = {
  '/our-story': 'OurStory', '/programs': 'Programs', '/programs/*': 'ProgramDetail', '/studio': 'Studio', '/online': 'Online',
  '/schedule': 'Schedule', '/instructors': 'Instructors', '/gallery': 'Gallery', '/contact': 'Contact', '/faq': 'Faq',
  '/services': 'Services', '/locations': 'Locations', '/testimonials': 'TestimonialsPage',
  '/blog': 'Blog', '/blog/*': 'BlogPost', '/privacy': 'Legal', '/terms': 'Legal', '*': 'CustomPage',
};
const manifestPath = path.join(root, 'client', 'dist', '.vite', 'manifest.json');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
const entryCss = new Set([...(manifest['index.html']?.css ?? []), ...(manifest['index.html']?.imports ?? []).flatMap((k) => manifest[k].css ?? [])]);
const entryJs = new Set([manifest['index.html']?.file, ...(manifest['index.html']?.imports ?? []).map((k) => manifest[k].file)]);
const collect = (key, seen = new Set()) => {
  if (seen.has(key) || !manifest[key]) return seen;
  seen.add(key);
  for (const dep of manifest[key].imports ?? []) collect(dep, seen);
  return seen;
};
const routeAssets = {};
for (const [route, page] of Object.entries(PAGES)) {
  const keys = [...collect(`src/pages/${page}.tsx`)];
  if (!keys.length) throw new Error(`finalize-build: no manifest entry for src/pages/${page}.tsx`);
  routeAssets[route] = {
    css: [...new Set(keys.flatMap((k) => manifest[k].css ?? []))].filter((c) => !entryCss.has(c)).map((c) => '/' + c),
    js: keys.map((k) => manifest[k].file).filter((j) => !entryJs.has(j)).map((j) => '/' + j),
  };
}
await writeFile(path.join(root, 'client', 'dist-server', 'route-assets.json'), JSON.stringify(routeAssets, null, 1));
// The manifest is a build artefact; don't serve it publicly.
await rm(path.join(root, 'client', 'dist', '.vite'), { recursive: true, force: true });
console.log(`route-assets.json written for ${Object.keys(routeAssets).length} routes`);
