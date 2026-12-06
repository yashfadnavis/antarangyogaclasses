import { HttpError, handle, json } from './_lib/http.js';
import { getPublishedPost, listPosts, listPrograms } from './_lib/content.js';

const CACHE = { 'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=86400' };

/**
 * GET /api/content?type=programs | posts | post&slug=
 * Public, published-only content for client-side navigation (first loads are server-rendered).
 */
export const GET = handle(async (req) => {
  const p = new URL(req.url).searchParams;
  switch (p.get('type')) {
    case 'programs':
      return json({ programs: await listPrograms({ publishedOnly: true }) }, 200, CACHE);
    case 'posts':
      return json({ posts: await listPosts({ publishedOnly: true, limit: Number(p.get('limit') ?? 200) }) }, 200, CACHE);
    case 'post': {
      const post = await getPublishedPost(p.get('slug') ?? '');
      if (!post) throw new HttpError(404, 'Not found.');
      return json({ post }, 200, CACHE);
    }
    default:
      throw new HttpError(400, 'Unknown content type.');
  }
});
