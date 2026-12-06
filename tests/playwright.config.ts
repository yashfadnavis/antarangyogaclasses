import { defineConfig, devices } from '@playwright/test';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * End-to-end tests run against the PRODUCTION build served exactly like Vercel (tools/serve-local.ts):
 * server-rendered pages, real functions, a throwaway local database seeded with sample content.
 * Run `npm run build` first (the e2e script does it).
 */
const PORT = 4200;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DB = path.join(ROOT, '.data', 'e2e.db');
// The config is evaluated again in every worker: generate the password once (main process) and let workers inherit it.
process.env.E2E_ADMIN_PASSWORD ??= randomBytes(9).toString('base64url');
export const E2E_ADMIN = { email: 'e2e-admin@antarang.test', password: process.env.E2E_ADMIN_PASSWORD };
process.env.E2E_ADMIN_EMAIL = E2E_ADMIN.email;
process.env.E2E_ADMIN_PASSWORD = E2E_ADMIN.password;
process.env.E2E_DB = DB;

if (!process.env.E2E_BASE_URL && !process.env.TEST_WORKER_INDEX) {
  for (const f of [DB, `${DB}-wal`, `${DB}-shm`]) rmSync(f, { force: true });
}

const serverEnv = {
  NODE_ENV: 'test',
  PORT: String(PORT),
  TURSO_DATABASE_URL: `file:${DB.split(path.sep).join('/')}`,
  IP_HASH_SALT: 'e2e-salt-0123456789',
  ENQUIRY_RATE_LIMIT_MAX: '1000',
  ADMIN_EMAIL: E2E_ADMIN.email,
  ADMIN_PASSWORD_HASH: bcrypt.hashSync(E2E_ADMIN.password, 8),
  SESSION_SECRET: randomBytes(32).toString('hex'),
};

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: 4,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { outputFolder: '../playwright-report', open: 'never' }]],
  outputDir: '../test-results',
  use: { baseURL: process.env.E2E_BASE_URL ?? `http://localhost:${PORT}`, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, grep: /@mobile/ },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: 'npx tsx tools/seed-dev.ts && npx tsx tools/serve-local.ts',
        cwd: ROOT,
        url: `http://localhost:${PORT}/api/health`,
        reuseExistingServer: false,
        timeout: 120_000,
        env: serverEnv,
      },
});
