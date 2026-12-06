import { createHash } from 'node:crypto';
import { env } from './env.js';
import { query, run } from './db.js';

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public extra: Record<string, unknown> = {},
  ) {
    super(message);
  }
}

const SECURITY = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

export function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...SECURITY, ...headers },
  });
}

export function text(body: string, contentType: string, cache = 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400'): Response {
  return new Response(body, { status: 200, headers: { 'Content-Type': `${contentType}; charset=utf-8`, 'Cache-Control': cache, ...SECURITY } });
}

/** Wraps a handler: maps HttpError to JSON, never leaks internals. */
export function handle(fn: (req: Request) => Promise<Response>) {
  return async (req: Request): Promise<Response> => {
    try {
      return await fn(req);
    } catch (err) {
      if (err instanceof HttpError) return json({ error: err.message, ...err.extra }, err.status);
      const e = err as { code?: string; message?: string };
      if (/SQLITE_BUSY|fetch failed|ECONNREFUSED|ENOTFOUND|LIBSQL/i.test(`${e.code} ${e.message}`)) {
        console.error('[db]', e.message);
        return json({ error: 'Our enquiry system is temporarily unavailable. Please try again shortly.' }, 503);
      }
      console.error('[api]', err);
      return json({ error: 'Something went wrong on our side. Please try again.' }, 500);
    }
  };
}

/** Reads a JSON body with a size cap (default 10 KB). */
export async function readJson<T = unknown>(req: Request, maxBytes = 10_240): Promise<T> {
  const length = Number(req.headers.get('content-length') ?? 0);
  if (length > maxBytes) throw new HttpError(413, 'Your message is too long. Please shorten it and try again.');
  const raw = await req.text();
  if (raw.length > maxBytes) throw new HttpError(413, 'Your message is too long. Please shorten it and try again.');
  try {
    return (raw ? JSON.parse(raw) : {}) as T;
  } catch {
    throw new HttpError(400, 'The request could not be read.');
  }
}

export function clientIp(req: Request): string {
  return (req.headers.get('x-forwarded-for')?.split(',')[0] ?? req.headers.get('x-real-ip') ?? '').trim() || 'unknown';
}

export function hashIp(ip: string): string {
  return createHash('sha256').update(`${env().IP_HASH_SALT}:${ip}`).digest('hex');
}

/**
 * Sliding-window rate limit stored in the database (serverless instances share no memory).
 * Throws 429 when `max` hits already happened for `key` inside the window.
 */
export async function rateLimit(key: string, max: number, windowMs: number, message: string) {
  const now = Date.now();
  const since = now - windowMs;
  const [{ n }] = await query<{ n: number }>('SELECT COUNT(*) AS n FROM rate_hits WHERE key = ? AND ts > ?', [key, since]);
  if (Number(n) >= max) throw new HttpError(429, message);
  await run('INSERT INTO rate_hits (key, ts) VALUES (?, ?)', [key, now]);
  // Opportunistic cleanup of old rows.
  if (Math.random() < 0.05) await run('DELETE FROM rate_hits WHERE ts < ?', [now - 24 * 3600_000]);
}

/** Mutating admin requests must come from our own pages (defence in depth on top of SameSite=Strict). */
export function assertSameOrigin(req: Request) {
  const origin = req.headers.get('origin');
  if (!origin) return; // same-origin fetches from older browsers / server tests
  const self = new URL(req.url).origin;
  const allowed = [self, env().ANTARANG_SITE_URL?.replace(/\/$/, '')].filter(Boolean);
  if (!allowed.includes(origin)) throw new HttpError(403, 'Forbidden.');
}

export function methodNotAllowed(): Response {
  return json({ error: 'Method not allowed.' }, 405);
}
