// Production talks to Turso over HTTPS with the pure-JS client: no native binary to bundle.
// The native client (needed only for local `file:` databases) is loaded lazily, so it is
// never imported on Vercel, where its platform binary is often missing from the function bundle.
import { createClient as createRemoteClient, type Client, type InValue } from '@libsql/client/web';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { env } from './env.js';

let client: Client | undefined;
let migrated: Promise<void> | undefined;

const MIGRATIONS: string[] = [
  `CREATE TABLE IF NOT EXISTS enquiries (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    format TEXT NOT NULL,
    online_format TEXT,
    program TEXT,
    preferred_time TEXT,
    start_date TEXT,
    intent TEXT NOT NULL DEFAULT 'enquiry',
    message TEXT,
    consent INTEGER NOT NULL,
    source TEXT,
    status TEXT NOT NULL DEFAULT 'new',
    notes TEXT,
    ip_hash TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS enquiries_created ON enquiries (created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS enquiries_status ON enquiries (status, created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS enquiries_dupe ON enquiries (phone, format, created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS posts (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    excerpt TEXT NOT NULL DEFAULT '',
    body_md TEXT NOT NULL DEFAULT '',
    body_html TEXT NOT NULL DEFAULT '',
    cover_url TEXT,
    cover_alt TEXT,
    tags TEXT NOT NULL DEFAULT '[]',
    author TEXT,
    seo_title TEXT,
    seo_description TEXT,
    status TEXT NOT NULL DEFAULT 'draft',
    published_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS posts_published ON posts (status, published_at DESC)`,
  `CREATE TABLE IF NOT EXISTS programs (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    summary TEXT NOT NULL DEFAULT '',
    body_md TEXT NOT NULL DEFAULT '',
    body_html TEXT NOT NULL DEFAULT '',
    levels TEXT NOT NULL DEFAULT '[]',
    duration_min INTEGER,
    formats TEXT NOT NULL DEFAULT '[]',
    online_formats TEXT NOT NULL DEFAULT '[]',
    approach TEXT NOT NULL DEFAULT '',
    benefits TEXT NOT NULL DEFAULT '[]',
    suitable_for TEXT NOT NULL DEFAULT '[]',
    image_url TEXT,
    image_alt TEXT,
    seo_title TEXT,
    seo_description TEXT,
    status TEXT NOT NULL DEFAULT 'draft',
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_sample INTEGER NOT NULL DEFAULT 0,
    published_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS programs_published ON programs (status, sort_order)`,
  `CREATE TABLE IF NOT EXISTS pages (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    intro TEXT NOT NULL DEFAULT '',
    hero_url TEXT,
    hero_alt TEXT,
    blocks TEXT NOT NULL DEFAULT '[]',
    show_in TEXT NOT NULL DEFAULT 'none',
    nav_label TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    seo_title TEXT,
    seo_description TEXT,
    status TEXT NOT NULL DEFAULT 'draft',
    published_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS pages_published ON pages (status, sort_order)`,
  `CREATE TABLE IF NOT EXISTS rate_hits (
    key TEXT NOT NULL,
    ts INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS rate_hits_key ON rate_hits (key, ts)`,
];

export function db(): Client {
  if (!client) {
    const url = env().TURSO_DATABASE_URL;
    if (url.startsWith('file:')) {
      if (process.env.VERCEL) {
        throw new Error('TURSO_DATABASE_URL is not set (or is a file: path). Set it to your libsql://… Turso URL in Vercel → Settings → Environment Variables, then redeploy.');
      }
      const dir = url.slice(5).split('/').slice(0, -1).join('/');
      if (dir) mkdirSync(dir, { recursive: true });
      const local = createRequire(import.meta.url)('@libsql/client') as { createClient: typeof createRemoteClient };
      client = local.createClient({ url });
    } else {
      client = createRemoteClient({ url, authToken: env().TURSO_AUTH_TOKEN });
    }
  }
  return client;
}

/** Idempotent schema setup, run once per cold start before the first query. */
export function ready(): Promise<void> {
  if (!migrated) {
    migrated = (async () => {
      await db().batch(MIGRATIONS, 'write');
    })().catch((err) => {
      migrated = undefined;
      throw err;
    });
  }
  return migrated;
}

export async function query<T = Record<string, unknown>>(sql: string, args: InValue[] = []): Promise<T[]> {
  await ready();
  const rs = await db().execute({ sql, args });
  return rs.rows as unknown as T[];
}

export async function run(sql: string, args: InValue[] = []): Promise<number> {
  await ready();
  const rs = await db().execute({ sql, args });
  return rs.rowsAffected;
}

/** For tests: drop the cached client so a new TURSO_DATABASE_URL is used. */
export function resetDb() {
  client?.close();
  client = undefined;
  migrated = undefined;
}

export const nowIso = () => new Date().toISOString();
export const newId = () => crypto.randomUUID();
