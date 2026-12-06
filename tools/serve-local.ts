/**
 * Production-like local server: serves client/dist and routes requests exactly like vercel.json
 * (rewrites → Vercel Functions in /api). Used for end-to-end tests and Lighthouse before deploying.
 * Usage: npm run build && npm start   (PORT defaults to 4100; env from .env)
 */
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { gzipSync } from 'node:zlib';
import { readFile, stat } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'client', 'dist');
const PORT = Number(process.env.PORT ?? 4100);
const vercel = JSON.parse(readFileSync(path.join(ROOT, 'vercel.json'), 'utf8')) as {
  rewrites: { source: string; destination: string }[];
  headers: { source: string; headers: { key: string; value: string }[] }[];
};

const TYPES: Record<string, string> = {
  '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json',
  '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png', '.txt': 'text/plain', '.ico': 'image/x-icon',
};

/** vercel.json source patterns → RegExp (supports :param and raw regex groups used in this project). */
function toRegex(source: string) {
  let names: string[] = [];
  const pattern = source.replace(/:([a-z]+)/gi, (_m, n) => {
    names.push(n);
    return '([^/]+?)';
  });
  return { re: new RegExp(`^${pattern}$`), names };
}
const rewrites = vercel.rewrites.map((r) => ({ ...r, ...toRegex(r.source) }));

// Vercel compresses text responses; do the same so local Lighthouse numbers are representative.
function send(res: ServerResponse, body: Buffer) {
  const type = String(res.getHeader('Content-Type') ?? '');
  if (body.length > 1024 && /text|javascript|json|xml|svg/.test(type) && /\bgzip\b/.test(String(res.req?.headers['accept-encoding'] ?? ''))) {
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Vary', 'Accept-Encoding');
    res.removeHeader('Content-Length');
    return res.end(gzipSync(body));
  }
  res.end(body);
}

async function serveStatic(pathname: string, res: ServerResponse): Promise<boolean> {
  const candidates = [pathname, `${pathname}.html`];
  for (const c of candidates) {
    const file = path.join(DIST, decodeURIComponent(c));
    if (!file.startsWith(DIST)) return false;
    try {
      if ((await stat(file)).isFile()) {
        res.setHeader('Content-Type', TYPES[path.extname(file)] ?? 'application/octet-stream');
        if (pathname.startsWith('/assets/')) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        send(res, await readFile(file));
        return true;
      }
    } catch {
      /* not a file */
    }
  }
  return false;
}

async function callFunction(fnPath: string, url: URL, req: IncomingMessage, res: ServerResponse) {
  const mod = (await import(pathToFileURL(path.join(ROOT, `${fnPath}.ts`)).href)) as Record<string, (r: Request) => Promise<Response>>;
  const method = (req.method ?? 'GET').toUpperCase();
  const fn = mod[method];
  if (!fn) {
    res.statusCode = 405;
    return res.end('Method not allowed');
  }
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(c as Buffer);
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v);
  headers.set('x-forwarded-for', req.socket.remoteAddress ?? '127.0.0.1');
  const response = await fn(new Request(url, { method, headers, body: method === 'GET' || method === 'HEAD' ? undefined : Buffer.concat(chunks) }));
  res.statusCode = response.status;
  response.headers.forEach((v, k) => res.setHeader(k, v));
  const cookies = response.headers.getSetCookie?.();
  if (cookies?.length) res.setHeader('set-cookie', cookies);
  send(res, Buffer.from(await response.arrayBuffer()));
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', `http://${req.headers.host}`);
    for (const h of vercel.headers) if (toRegex(h.source).re.test(url.pathname)) for (const { key, value } of h.headers) res.setHeader(key, value);

    // Vercel Image Optimization is not available locally: serve the original image.
    if (url.pathname === '/_vercel/image') {
      const src = url.searchParams.get('url') ?? '';
      if (src.startsWith('/') && (await serveStatic(src, res))) return;
      res.statusCode = 302;
      res.setHeader('Location', src);
      return res.end();
    }
    if (url.pathname.startsWith('/api/')) return await callFunction(url.pathname.replace(/\/$/, ''), url, req, res);
    if (await serveStatic(url.pathname, res)) return;

    for (const r of rewrites) {
      const m = url.pathname.match(r.re);
      if (!m) continue;
      let dest = r.destination;
      r.names.forEach((n, i) => (dest = dest.replace(`:${n}`, m[i + 1])));
      dest = dest.replace(/\$(\d)/g, (_x, i) => m[Number(i)] ?? '');
      const target = new URL(dest, url);
      url.searchParams.forEach((v, k) => target.searchParams.has(k) || target.searchParams.set(k, v));
      return await callFunction(target.pathname, target, req, res);
    }
    res.statusCode = 404;
    res.end('Not found');
  } catch (err) {
    console.error(err);
    res.statusCode = 500;
    res.end('Server error');
  }
}).listen(PORT, () => console.log(`Production-like server on http://localhost:${PORT}`));
