// After `vite build` + `vite build --ssr`: move the HTML template out of the static output so that
// every page request reaches api/render.ts (a static index.html would otherwise be served for "/").
import { rename, access, writeFile } from 'node:fs/promises';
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
