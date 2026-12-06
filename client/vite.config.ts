import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';

const ROOT = path.resolve(__dirname, '..');

/** URL rewrites shared with vercel.json for the discovery files. */
const DISCOVERY: Record<string, string> = {
  '/sitemap.xml': '/api/discovery?file=sitemap',
  '/robots.txt': '/api/discovery?file=robots',
  '/llms.txt': '/api/discovery?file=llms',
  '/blog/rss.xml': '/api/discovery?file=rss',
};

/**
 * Development only: runs the Vercel Functions in /api inside the Vite dev server, so `npm run dev`
 * gives a working site + admin + database without the Vercel CLI. Production uses real Vercel Functions.
 */
function vercelFunctionsDev(): Plugin {
  return {
    name: 'antarang-vercel-functions-dev',
    apply: 'serve',
    configureServer(server: ViteDevServer) {
      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next) => {
        let url = req.url ?? '/';
        const pathOnly = url.split('?')[0];
        if (DISCOVERY[pathOnly]) url = DISCOVERY[pathOnly];
        if (!url.startsWith('/api/')) return next();
        const fnPath = url.split('?')[0].replace(/\/$/, '');
        const file = path.join(ROOT, `${fnPath}.ts`);
        try {
          const mod = (await server.ssrLoadModule(file)) as Record<string, (r: Request) => Promise<Response>>;
          const method = (req.method ?? 'GET').toUpperCase();
          const fn = mod[method];
          if (!fn) {
            res.statusCode = 405;
            return res.end('Method not allowed');
          }
          const chunks: Buffer[] = [];
          for await (const c of req) chunks.push(c as Buffer);
          const body = chunks.length ? Buffer.concat(chunks) : undefined;
          const headers = new Headers();
          for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v);
          headers.set('x-forwarded-for', req.socket.remoteAddress ?? '127.0.0.1');
          const request = new Request(`http://${req.headers.host}${url}`, { method, headers, body: method === 'GET' || method === 'HEAD' ? undefined : body });
          const response = await fn(request);
          res.statusCode = response.status;
          response.headers.forEach((v, k) => res.setHeader(k, v));
          const set = response.headers.getSetCookie?.();
          if (set?.length) res.setHeader('set-cookie', set);
          res.end(Buffer.from(await response.arrayBuffer()));
        } catch (err) {
          if ((err as { code?: string }).code === 'ERR_LOAD_URL' || /Failed to load url/.test(String(err))) return next();
          server.config.logger.error(String((err as Error).stack ?? err));
          res.statusCode = 500;
          res.end('Dev function error');
        }
      });
    },
  };
}

export default defineConfig(({ command, mode, isSsrBuild }) => {
  const env = loadEnv(mode, process.cwd(), 'ANTARANG_');
  // Server-side env for the dev functions (Turso, Resend, admin…) comes from the repo-root .env.
  if (command === 'serve') {
    Object.assign(process.env, loadEnv(mode, ROOT, ''));
    // Relative local paths in .env are relative to the repo root, not client/.
    const db = process.env.TURSO_DATABASE_URL;
    if (db?.startsWith('file:') && !path.isAbsolute(db.slice(5))) process.env.TURSO_DATABASE_URL = 'file:' + path.join(ROOT, db.slice(5)).split(path.sep).join('/');
    process.env.ANTARANG_REPO_ROOT = ROOT;
  }

  if (command === 'build' && env.ANTARANG_DEMO_CONTENT === 'true' && process.env.ANTARANG_ALLOW_DEMO_BUILD !== 'true') {
    throw new Error('ANTARANG_DEMO_CONTENT=true in a production build. Remove it, or set ANTARANG_ALLOW_DEMO_BUILD=true for a labelled demo build.');
  }

  return {
    plugins: [react(), vercelFunctionsDev()],
    // Only variables starting with ANTARANG_ are exposed to browser code.
    envPrefix: 'ANTARANG_',
    server: { port: 5173, fs: { allow: [ROOT] } },
    // The server bundle must be self-contained: Vercel loads it from api/render.ts at runtime.
    ssr: command === 'build' ? { noExternal: true } : {},
    build: {
      target: 'es2020',
      cssCodeSplit: true,
      // The client manifest tells the server renderer which CSS/JS each lazy page needs (no unstyled flash).
      manifest: !isSsrBuild,
      outDir: isSsrBuild ? 'dist-server' : 'dist',
      emptyOutDir: true,
      rollupOptions: isSsrBuild
        ? { output: { format: 'es', entryFileNames: 'entry-server.js' } }
        : {
            output: {
              manualChunks(id) {
                if (id.includes('node_modules/gsap') || id.includes('node_modules/@gsap')) return 'gsap';
                if (id.includes('node_modules/react') || id.includes('node_modules/scheduler')) return 'react';
                if (id.includes('node_modules/marked')) return 'admin-vendor';
                return undefined;
              },
            },
          },
    },
    test: { environment: 'node', include: ['src/**/*.test.ts'] },
  };
});
