import { requireAdmin } from '../_lib/auth.js';
import { HttpError, handle, json, readJson } from '../_lib/http.js';
import { deletePage, getPageById, listPages, pageDto, savePage } from '../_lib/content.js';
import { pingIndexNow } from '../_lib/indexnow.js';

const idOf = (req: Request) => new URL(req.url).searchParams.get('id') ?? undefined;
const changed = (slug: string, prev?: string | null) => [`/${slug}`, ...(prev ? [`/${prev}`] : [])];

/** GET /api/admin/pages[?id=] — list all (incl. drafts) or one with its blocks. */
export const GET = handle(async (req) => {
  await requireAdmin(req);
  const id = idOf(req);
  if (id) {
    const row = await getPageById(id);
    if (!row) throw new HttpError(404, 'Page not found.');
    return json({ page: pageDto(row) });
  }
  return json({ pages: await listPages({ publishedOnly: false }) });
});

export const POST = handle(async (req) => {
  await requireAdmin(req);
  const saved = await savePage(await readJson(req, 400_000));
  if (saved.status === 'published') await pingIndexNow(req, changed(saved.slug));
  return json(saved, 201);
});

export const PUT = handle(async (req) => {
  await requireAdmin(req);
  const id = idOf(req);
  if (!id) throw new HttpError(400, 'Missing page id.');
  const saved = await savePage(await readJson(req, 400_000), id);
  if (saved.status === 'published' || saved.previousSlug) await pingIndexNow(req, changed(saved.slug, saved.previousSlug));
  return json(saved);
});

export const DELETE = handle(async (req) => {
  await requireAdmin(req);
  const id = idOf(req);
  const row = id ? await getPageById(id) : undefined;
  if (!id || !row) throw new HttpError(404, 'Page not found.');
  await deletePage(id);
  if (row.status === 'published') await pingIndexNow(req, changed(row.slug));
  return json({ ok: true });
});
