import { requireAdmin } from '../_lib/auth.js';
import { HttpError, handle, json, readJson } from '../_lib/http.js';
import { deletePost, getPostById, listPosts, postDto, savePost } from '../_lib/content.js';
import { pingIndexNow } from '../_lib/indexnow.js';

const idOf = (req: Request) => new URL(req.url).searchParams.get('id') ?? undefined;
const changed = (slug: string, prev?: string | null) => ['/blog', `/blog/${slug}`, ...(prev ? [`/blog/${prev}`] : []), '/sitemap.xml'];

/** GET /api/admin/posts[?id=] — list all (incl. drafts) or one. */
export const GET = handle(async (req) => {
  await requireAdmin(req);
  const id = idOf(req);
  if (id) {
    const row = await getPostById(id);
    if (!row) throw new HttpError(404, 'Post not found.');
    return json({ post: postDto(row) });
  }
  return json({ posts: await listPosts({ publishedOnly: false }) });
});

/** POST /api/admin/posts — create. */
export const POST = handle(async (req) => {
  await requireAdmin(req);
  const saved = await savePost(await readJson(req, 300_000));
  if (saved.status === 'published') await pingIndexNow(req, changed(saved.slug));
  return json(saved, 201);
});

/** PUT /api/admin/posts?id= — update. */
export const PUT = handle(async (req) => {
  await requireAdmin(req);
  const id = idOf(req);
  if (!id) throw new HttpError(400, 'Missing post id.');
  const saved = await savePost(await readJson(req, 300_000), id);
  if (saved.status === 'published' || saved.previousSlug) await pingIndexNow(req, changed(saved.slug, saved.previousSlug));
  return json(saved);
});

/** DELETE /api/admin/posts?id= */
export const DELETE = handle(async (req) => {
  await requireAdmin(req);
  const id = idOf(req);
  const row = id ? await getPostById(id) : undefined;
  if (!id || !row) throw new HttpError(404, 'Post not found.');
  await deletePost(id);
  if (row.status === 'published') await pingIndexNow(req, changed(row.slug));
  return json({ ok: true });
});
