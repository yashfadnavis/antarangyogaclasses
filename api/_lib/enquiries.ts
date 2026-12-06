import { newId, nowIso, query, run } from './db.js';
import type { EnquiryInput } from './enquiry-schema.js';

export const ENQUIRY_STATUSES = ['new', 'contacted', 'enrolled', 'closed'] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;

export type CreateResult = { id: string; duplicate: boolean };

/** Saves an enquiry unless the same phone + format was received in the last 10 minutes. */
export async function createEnquiry(e: EnquiryInput, ipHash: string): Promise<CreateResult> {
  const since = new Date(Date.now() - DUPLICATE_WINDOW_MS).toISOString();
  const existing = await query<{ id: string }>(
    'SELECT id FROM enquiries WHERE phone = ? AND format = ? AND created_at >= ? ORDER BY created_at DESC LIMIT 1',
    [e.phone, e.format, since],
  );
  if (existing[0]) return { id: existing[0].id, duplicate: true };

  const id = newId();
  const now = nowIso();
  await run(
    `INSERT INTO enquiries (id, name, phone, email, format, online_format, program, preferred_time, start_date, intent, message, consent, source, status, ip_hash, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?, ?)`,
    [id, e.name, e.phone, e.email ?? null, e.format, e.onlineFormat ?? null, e.program ?? null, e.preferredTime ?? null, e.startDate ?? null, e.intent, e.message ?? null, e.consent ? 1 : 0, e.source ?? null, ipHash, now, now],
  );
  return { id, duplicate: false };
}

export type EnquiryRow = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  format: string;
  online_format: string | null;
  program: string | null;
  preferred_time: string | null;
  start_date: string | null;
  intent: string;
  message: string | null;
  source: string | null;
  status: EnquiryStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

const COLUMNS = 'id, name, phone, email, format, online_format, program, preferred_time, start_date, intent, message, source, status, notes, created_at, updated_at';

export async function listEnquiries(opts: { status?: string; q?: string; limit?: number; offset?: number }) {
  const where: string[] = [];
  const args: (string | number)[] = [];
  if (opts.status && (ENQUIRY_STATUSES as readonly string[]).includes(opts.status)) {
    where.push('status = ?');
    args.push(opts.status);
  }
  if (opts.q) {
    where.push('(name LIKE ? OR phone LIKE ? OR email LIKE ? OR program LIKE ?)');
    const like = `%${opts.q.replace(/[%_]/g, '')}%`;
    args.push(like, like, like, like);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const limit = Math.min(opts.limit ?? 50, 200);
  const rows = await query<EnquiryRow>(`SELECT ${COLUMNS} FROM enquiries ${clause} ORDER BY created_at DESC LIMIT ? OFFSET ?`, [...args, limit, opts.offset ?? 0]);
  const [{ n }] = await query<{ n: number }>(`SELECT COUNT(*) AS n FROM enquiries ${clause}`, args);
  const counts = await query<{ status: string; n: number }>('SELECT status, COUNT(*) AS n FROM enquiries GROUP BY status');
  return { items: rows, total: Number(n), counts: Object.fromEntries(counts.map((c) => [c.status, Number(c.n)])) };
}

export async function updateEnquiry(id: string, patch: { status?: string; notes?: string }) {
  const sets: string[] = [];
  const args: (string | null)[] = [];
  if (patch.status !== undefined) {
    if (!(ENQUIRY_STATUSES as readonly string[]).includes(patch.status)) return false;
    sets.push('status = ?');
    args.push(patch.status);
  }
  if (patch.notes !== undefined) {
    sets.push('notes = ?');
    args.push(patch.notes.slice(0, 2000));
  }
  if (!sets.length) return false;
  sets.push('updated_at = ?');
  args.push(nowIso());
  return (await run(`UPDATE enquiries SET ${sets.join(', ')} WHERE id = ?`, [...args, id])) > 0;
}

export async function deleteEnquiry(id: string) {
  return (await run('DELETE FROM enquiries WHERE id = ?', [id])) > 0;
}
