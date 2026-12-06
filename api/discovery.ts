import { env, siteUrl } from './_lib/env.js';
import { handle, text } from './_lib/http.js';
import { llmsTxt, robotsTxt, rssXml, sitemapXml } from './_lib/seo.js';

/**
 * GET /api/discovery?file=sitemap|robots|llms|rss|indexnow
 * Served at /sitemap.xml, /robots.txt, /llms.txt, /blog/rss.xml and /indexnow-<key>.txt via vercel.json rewrites.
 * Generated from the database on request and cached at the edge for 5 minutes, so new pages appear without a rebuild.
 */
export const GET = handle(async (req) => {
  const base = siteUrl(req);
  switch (new URL(req.url).searchParams.get('file')) {
    case 'sitemap':
      return text(await sitemapXml(base), 'application/xml');
    case 'robots':
      return text(robotsTxt(base), 'text/plain');
    case 'llms':
      return text(await llmsTxt(base), 'text/plain');
    case 'rss':
      return text(await rssXml(base), 'application/rss+xml');
    case 'indexnow': {
      const key = env().INDEXNOW_KEY;
      return key ? text(key, 'text/plain') : new Response('Not found', { status: 404 });
    }
    default:
      return new Response('Not found', { status: 404 });
  }
});
