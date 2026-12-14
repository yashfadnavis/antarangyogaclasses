import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { siteUrl } from './_lib/env.js';
import { handle } from './_lib/http.js';
import { getPublishedPage, getPublishedPost, listPages, listPosts, listPrograms, PAGE_RESERVED } from './_lib/content.js';

type Render = (url: string, data: unknown, site: string) => Promise<{ html: string; head: string; status: number; redirect?: string }>;

const ROOT = process.cwd();
let template: string | undefined;
let render: Render | undefined;
let scriptHashes: string[] = [];
let routeAssets: Record<string, { css: string[]; js: string[] }> = {};

async function load() {
  if (template && render) return;
  template = await readFile(path.join(ROOT, 'client', 'dist-server', 'template.html'), 'utf8');
  const mod = (await import(pathToFileURL(path.join(ROOT, 'client', 'dist-server', 'entry-server.js')).href)) as { render: Render };
  render = mod.render;
  routeAssets = JSON.parse(await readFile(path.join(ROOT, 'client', 'dist-server', 'route-assets.json'), 'utf8').catch(() => '{}'));
  // CSP: allow exactly the inline scripts in the template (the motion flag), nothing else.
  scriptHashes = [...template.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*type="application\/(?:ld\+)?json")[^>]*>([\s\S]*?)<\/script>/g)].map(
    (m) => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`,
  );
}

function csp() {
  return [
    "default-src 'self'",
    `script-src 'self' ${scriptHashes.join(' ')}`.trim(),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://*.public.blob.vercel-storage.com",
    "font-src 'self' data:",
    "connect-src 'self'",
    "frame-src 'self' https://www.google.com https://maps.google.com",
    "form-action 'self'",
    "frame-ancestors 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    'upgrade-insecure-requests',
  ].join('; ');
}

/** The home hero photo is the largest paint on '/', so fetch it early there (and only there). */
const HERO_PRELOAD =
  '<link rel="preload" as="image" type="image/avif" imagesrcset="/images/hero-480.avif 480w, /images/hero-800.avif 800w" imagesizes="(min-width: 900px) 42vw, 92vw" fetchpriority="high" />\n    ';

/** Stylesheets + modulepreloads for the lazy page that renders this path (home is in the entry bundle). */
function pageAssets(pathname: string): string {
  if (pathname === '/') return '';
  const clean = pathname.replace(/\/+$/, '') || '/';
  const parent = clean.slice(0, clean.lastIndexOf('/')) + '/*';
  const a = routeAssets[clean] ?? (clean.split('/').length === 3 ? routeAssets[parent] : undefined) ?? routeAssets['*'];
  if (!a) return '';
  return [...a.css.map((h) => `<link rel="stylesheet" crossorigin href="${h}" />`), ...a.js.map((h) => `<link rel="modulepreload" crossorigin href="${h}" />`)].join('\n    ') + '\n    ';
}

const safeJson = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, '');

/**
 * Server-renders every public page (rewritten here by vercel.json) so search engines and AI assistants
 * receive complete HTML. Cached at the edge for 60s and served stale while revalidating, so newly published
 * journal posts and programs appear within about a minute without a redeploy.
 */
export const GET = handle(async (req) => {
  await load();
  const incoming = new URL(req.url);
  const pathname = incoming.searchParams.get('path') || incoming.pathname;
  const search = new URLSearchParams(incoming.searchParams);
  search.delete('path');
  const base = siteUrl(req);
  const fullUrl = `${base || incoming.origin}${pathname}${search.size ? `?${search}` : ''}`;
  const headers: Record<string, string> = {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Security-Policy': csp(),
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  };

  // Admin: client-only shell, never cached or indexed.
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const shell = template!
      .replace(/<title>[\s\S]*?<\/title>\s*/, '')
      .replace(/<meta name="description"[^>]*>\s*/, '')
      .replace('<!--app-head-->', '<title>Admin | Antarang Yoga Classes</title>\n    <meta name="robots" content="noindex, nofollow" />');
    return new Response(shell, { status: 200, headers: { ...headers, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } });
  }

  // Data each page needs, read once per request (cheap; responses are edge-cached).
  const postMatch = pathname.match(/^\/blog\/([a-z0-9-]+)\/?$/);
  // A single-segment address that is not a built-in page may be a page built in the admin.
  const pageSlug = pathname.match(/^\/([a-z0-9-]+)\/?$/)?.[1];
  const pageMatch = pageSlug && !PAGE_RESERVED.has(pageSlug) ? pageSlug : undefined;
  // If the database is unreachable, still serve the page (with its "being finalised" states)
  // rather than taking the whole site down; the error goes to the function logs.
  let dbFailed = false;
  const [programs, posts, post, pages, page] = await Promise.all([
    listPrograms({ publishedOnly: true }),
    listPosts({ publishedOnly: true, limit: pathname === '/blog' ? 200 : 6 }),
    postMatch ? getPublishedPost(postMatch[1]) : Promise.resolve(undefined),
    listPages({ publishedOnly: true }),
    pageMatch ? getPublishedPage(pageMatch) : Promise.resolve(undefined),
  ]).catch((err: unknown) => {
    dbFailed = true;
    console.error('[render] database unavailable, rendering without content:', err);
    return [[], [], undefined, [], undefined] as [
      Awaited<ReturnType<typeof listPrograms>>,
      Awaited<ReturnType<typeof listPosts>>,
      undefined,
      Awaited<ReturnType<typeof listPages>>,
      undefined,
    ];
  });
  const data = {
    programs,
    posts,
    pages,
    ...(postMatch ? { post: post ?? null, postSlug: postMatch[1] } : {}),
    ...(pageMatch ? { page: page ?? null, pageSlug: pageMatch } : {}),
  };

  const result = await render!(fullUrl, data, base);
  if (result.redirect) return new Response(null, { status: result.status, headers: { Location: result.redirect } });

  const html = template!
    .replace(/<title>[\s\S]*?<\/title>\s*/, '')
    .replace(/<meta name="description"[^>]*>\s*/, '')
    .replace('<!--app-head-->', (pathname === '/' ? HERO_PRELOAD : '') + pageAssets(pathname) + result.head)
    .replace('<div id="root"></div>', `<div id="root">${result.html}</div>\n    <script type="application/json" id="antarang-data">${safeJson(data)}</script>`);

  const cache = dbFailed ? 'no-store' : result.status === 200 ?'public, max-age=0, s-maxage=60, stale-while-revalidate=86400' : 'public, max-age=0, s-maxage=30';
  return new Response(html, { status: result.status, headers: { ...headers, 'Cache-Control': cache } });
});
