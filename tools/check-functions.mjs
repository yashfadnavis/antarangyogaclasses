// Loads every Vercel function the way Vercel runs it: compiled to plain ESM and imported by Node,
// without tsx. Catches imports that only work under tsx/Vite (e.g. missing .js extensions),
// which otherwise fail in production with 500 FUNCTION_INVOCATION_FAILED. Run with
// --no-experimental-require-module: Vercel's runtime does not allow require() of ES modules.
import { execSync } from 'node:child_process';
import { cpSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, '.functions-check');
rmSync(out, { recursive: true, force: true });
execSync(`npx tsc -p tsconfig.json --noEmit false --allowImportingTsExtensions false --outDir "${out}" --rootDir .`, { cwd: root, stdio: 'inherit' });
// tsc does not copy plain .js sources; Vercel ships them as-is.
cpSync(path.join(root, 'api', '_lib', 'vendor'), path.join(out, 'api', '_lib', 'vendor'), { recursive: true, filter: (f) => !f.endsWith('.d.ts') });

// The bundled sanitize-html must match the installed (audited) version.
const installed = JSON.parse(readFileSync(path.join(root, 'node_modules', 'sanitize-html', 'package.json'), 'utf8')).version;
const vendored = readFileSync(path.join(root, 'api', '_lib', 'vendor', 'sanitize-html.js'), 'utf8').match(/sanitize-html@(\d+\.\d+\.\d+)/)?.[1];
if (vendored !== installed) {
  console.error(`api/_lib/vendor/sanitize-html.js is from ${vendored}, but sanitize-html@${installed} is installed. Run: npm run vendor:sanitize`);
  process.exit(1);
}

const functions = [];
const walk = (dir) => {
  for (const f of readdirSync(dir)) {
    const p = path.join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (f.endsWith('.js') && !f.startsWith('_') && !p.includes(`${path.sep}_lib${path.sep}`)) functions.push(p);
  }
};
walk(path.join(out, 'api'));

let failed = 0;
for (const file of functions) {
  try {
    const mod = await import(pathToFileURL(file).href);
    const handlers = Object.keys(mod).filter((k) => /^(GET|POST|PUT|PATCH|DELETE)$/.test(k));
    if (!handlers.length) throw new Error('exports no HTTP handlers');
    console.log(`ok    ${path.relative(out, file)}  ${handlers.join(',')}`);
  } catch (e) {
    failed++;
    console.error(`FAIL  ${path.relative(out, file)}  ${e.code ?? ''} ${e.message}`);
  }
}
rmSync(out, { recursive: true, force: true });
if (failed) {
  console.error(`\n${failed} function(s) cannot be loaded by Node as Vercel runs them.`);
  process.exit(1);
}
console.log(`\nAll ${functions.length} functions load under plain Node.`);
