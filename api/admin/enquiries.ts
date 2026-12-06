import { z } from 'zod';
import { requireAdmin } from '../_lib/auth.js';
import { HttpError, handle, json, readJson } from '../_lib/http.js';
import { ENQUIRY_STATUSES, deleteEnquiry, listEnquiries, updateEnquiry } from '../_lib/enquiries.js';

/** GET /api/admin/enquiries?status=&q=&offset= — leads list with counts per status. Add &format=csv to download. */
export const GET = handle(async (req) => {
  await requireAdmin(req);
  const p = new URL(req.url).searchParams;
  const result = await listEnquiries({ status: p.get('status') ?? undefined, q: p.get('q') ?? undefined, offset: Number(p.get('offset') ?? 0), limit: p.get('format') === 'csv' ? 200 : 50 });
  if (p.get('format') === 'csv') {
    const cols = ['created_at', 'name', 'phone', 'email', 'format', 'online_format', 'program', 'preferred_time', 'start_date', 'intent', 'status', 'message', 'notes'] as const;
    // Prefix risky leading characters so spreadsheet apps never evaluate cell formulas.
    const cell = (v: unknown) => {
      let s = String(v ?? '');
      if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
      return `"${s.replace(/"/g, '""')}"`;
    };
    const csv = [cols.join(','), ...result.items.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\r\n');
    return new Response(csv, {
      headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="antarang-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`, 'Cache-Control': 'no-store' },
    });
  }
  return json(result);
});

const Patch = z.object({ status: z.enum(ENQUIRY_STATUSES).optional(), notes: z.string().max(2000).optional() });

/** PATCH /api/admin/enquiries?id= — update status / private notes. */
export const PATCH = handle(async (req) => {
  await requireAdmin(req);
  const id = new URL(req.url).searchParams.get('id');
  const parsed = Patch.safeParse(await readJson(req, 4096));
  if (!id || !parsed.success) throw new HttpError(400, 'Invalid update.');
  if (!(await updateEnquiry(id, parsed.data))) throw new HttpError(404, 'Enquiry not found.');
  return json({ ok: true });
});

/** DELETE /api/admin/enquiries?id= — remove a lead (e.g. on a person's request to delete their data). */
export const DELETE = handle(async (req) => {
  await requireAdmin(req);
  const id = new URL(req.url).searchParams.get('id');
  if (!id || !(await deleteEnquiry(id))) throw new HttpError(404, 'Enquiry not found.');
  return json({ ok: true });
});
