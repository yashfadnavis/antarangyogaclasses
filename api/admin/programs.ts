import { requireAdmin } from '../_lib/auth.js';
import { HttpError, handle, json, readJson } from '../_lib/http.js';
import { deleteProgram, getProgramById, listPrograms, programDto, saveProgram } from '../_lib/content.js';
import { pingIndexNow } from '../_lib/indexnow.js';

const idOf = (req: Request) => new URL(req.url).searchParams.get('id') ?? undefined;
const changed = (slug: string, prev?: string | null) => ['/programs', `/programs/${slug}`, ...(prev ? [`/programs/${prev}`] : []), '/'];

/** GET /api/admin/programs[?id=] — list all (incl. drafts) or one. */
export const GET = handle(async (req) => {
  await requireAdmin(req);
  const id = idOf(req);
  if (id) {
    const row = await getProgramById(id);
    if (!row) throw new HttpError(404, 'Program not found.');
    return json({ program: programDto(row) });
  }
  return json({ programs: await listPrograms({ publishedOnly: false }) });
});

export const POST = handle(async (req) => {
  await requireAdmin(req);
  const saved = await saveProgram(await readJson(req, 150_000));
  if (saved.status === 'published') await pingIndexNow(req, changed(saved.slug));
  return json(saved, 201);
});

export const PUT = handle(async (req) => {
  await requireAdmin(req);
  const id = idOf(req);
  if (!id) throw new HttpError(400, 'Missing program id.');
  const saved = await saveProgram(await readJson(req, 150_000), id);
  if (saved.status === 'published' || saved.previousSlug) await pingIndexNow(req, changed(saved.slug, saved.previousSlug));
  return json(saved);
});

export const DELETE = handle(async (req) => {
  await requireAdmin(req);
  const id = idOf(req);
  const row = id ? await getProgramById(id) : undefined;
  if (!id || !row) throw new HttpError(404, 'Program not found.');
  await deleteProgram(id);
  if (row.status === 'published') await pingIndexNow(req, changed(row.slug));
  return json({ ok: true });
});
