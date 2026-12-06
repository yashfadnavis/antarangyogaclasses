import { z } from 'zod';

/**
 * Server-side configuration (Vercel project → Settings → Environment Variables).
 * Never prefixed with ANTARANG_: these are secrets and must not reach the browser bundle.
 */
const schema = z.object({
  NODE_ENV: z.string().default('development'),
  /** Turso database. Locally defaults to a file database. */
  TURSO_DATABASE_URL: z.string().default('file:.data/antarang.db'),
  TURSO_AUTH_TOKEN: z.string().optional(),
  /** Resend: email alerts for new enquiries (and nothing else). */
  RESEND_API_KEY: z.string().optional(),
  ENQUIRY_FROM_EMAIL: z.string().optional(), // e.g. "Antarang Website <enquiries@yourdomain.com>" (verified in Resend)
  ENQUIRY_NOTIFY_EMAIL: z.string().optional(), // where enquiries are sent
  /** Admin login (single studio admin). Hash with: npm run admin:hash -- "password" */
  ADMIN_EMAIL: z.string().optional(),
  ADMIN_PASSWORD_HASH: z.string().optional(),
  SESSION_SECRET: z.string().optional(),
  /** Vercel Blob (set automatically when a Blob store is connected to the project). */
  BLOB_READ_WRITE_TOKEN: z.string().optional(),
  /** Public site URL for canonical links, sitemap, feeds. Shared with the client build. */
  ANTARANG_SITE_URL: z.string().optional(),
  /** Optional: IndexNow key (Bing, Yandex, and search products built on Bing's index) */
  INDEXNOW_KEY: z.string().optional(),
  IP_HASH_SALT: z.string().default('change-me-in-production'),
  ENQUIRY_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(5),
});

export type Env = z.infer<typeof schema>;

let cached: Env | undefined;
export function env(): Env {
  if (!cached) cached = schema.parse(process.env);
  return cached;
}

/** For tests: re-read process.env. */
export function resetEnv() {
  cached = undefined;
}

export const isProduction = () => env().NODE_ENV === 'production' || process.env.VERCEL_ENV === 'production';

export function siteUrl(req?: Request): string {
  const configured = env().ANTARANG_SITE_URL?.replace(/\/$/, '');
  if (configured) return configured;
  if (req) return new URL(req.url).origin;
  return '';
}
