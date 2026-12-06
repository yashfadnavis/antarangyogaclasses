import { query } from './_lib/db';
import { json } from './_lib/http';

/** GET /api/health: uptime check; reports database reachability. */
export async function GET(): Promise<Response> {
  try {
    await query('SELECT 1');
    return json({ ok: true, db: 'up' });
  } catch {
    return json({ ok: true, db: 'down' });
  }
}
