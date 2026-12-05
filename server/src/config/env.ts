import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  MONGODB_URI: z.string().default('mongodb://127.0.0.1:27017/antarang'),
  /** Origin allowed for cross-origin API calls (only needed when client and API are on different hosts). */
  CLIENT_ORIGIN: z.string().optional(),
  /** Salt for hashing IP addresses; raw IPs are never stored. */
  IP_HASH_SALT: z.string().min(8).default('change-me-in-production'),
  /** Directory of the built client to serve in production. */
  CLIENT_DIST: z.string().optional(),
  /** Enquiries allowed per IP per 10 minutes. */
  ENQUIRY_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(5),
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().optional(),
  NOTIFY_EMAIL: z.string().optional(),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.issues.map((i) => i.path.join('.')).join(', '));
  process.exit(1);
}

export const env = parsed.data;

if (env.NODE_ENV === 'production' && env.IP_HASH_SALT === 'change-me-in-production') {
  console.warn('[config] IP_HASH_SALT is using the default value. Set a unique secret in production.');
}
