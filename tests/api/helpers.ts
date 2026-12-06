import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { resetDb } from '../../api/_lib/db';
import { resetEnv } from '../../api/_lib/env';

export const ADMIN = { email: 'owner@example.com', password: 'correct horse battery staple' };

/** Fresh libSQL file database + env for each test file. */
export function setupTestEnv(extra: Record<string, string> = {}) {
  const dir = mkdtempSync(path.join(tmpdir(), 'antarang-'));
  Object.assign(process.env, {
    NODE_ENV: 'test',
    TURSO_DATABASE_URL: `file:${dir.replace(/\\/g, '/')}/test.db`,
    IP_HASH_SALT: 'test-salt',
    ADMIN_EMAIL: ADMIN.email,
    ADMIN_PASSWORD_HASH: bcrypt.hashSync(ADMIN.password, 4),
    SESSION_SECRET: 'x'.repeat(40),
    ANTARANG_SITE_URL: 'https://antarang.example',
    ENQUIRY_RATE_LIMIT_MAX: '100',
    ...extra,
  });
  delete process.env.RESEND_API_KEY;
  delete process.env.BLOB_READ_WRITE_TOKEN;
  delete process.env.INDEXNOW_KEY;
  resetEnv();
  resetDb();
}

let ip = 0;
/** Builds a Request; each call gets a distinct client IP unless one is given. */
export function req(method: string, url: string, body?: unknown, headers: Record<string, string> = {}) {
  return new Request(`https://antarang.example${url}`, {
    method,
    headers: { 'Content-Type': 'application/json', 'x-forwarded-for': `10.0.0.${++ip % 250}`, ...headers },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
}

export async function loginCookie(): Promise<string> {
  const { POST } = await import('../../api/admin/session');
  const res = await POST(req('POST', '/api/admin/session', ADMIN, { origin: 'https://antarang.example' }));
  const set = res.headers.get('set-cookie')!;
  return set.split(';')[0];
}
