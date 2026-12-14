import { describe, expect, it } from 'vitest';
import bcrypt from 'bcryptjs';
import { ADMIN, req, setupTestEnv } from './helpers';
import { resetEnv } from '../../api/_lib/env';

setupTestEnv();
const session = await import('../../api/admin/session');
const origin = { origin: 'https://antarang.example' };
const login = (password: string) => session.POST(req('POST', '/api/admin/session', { email: ADMIN.email, password }, origin));
const setHash = (v: string) => {
  process.env.ADMIN_PASSWORD_HASH = v;
  resetEnv();
};

describe('admin login tolerates values pasted into the hosting dashboard', () => {
  it('accepts a hash pasted with quotes, spaces and a line break', async () => {
    setHash(`  "${bcrypt.hashSync(ADMIN.password, 4)}"\n`);
    expect((await login(ADMIN.password)).status).toBe(200);
  });

  it('accepts the plain password pasted where the hash belongs', async () => {
    setHash('Plain-Password-1');
    expect((await login('Plain-Password-1')).status).toBe(200);
    expect((await login('plain-password-1')).status).toBe(401);
  });

  it('forgives an accidental space around the typed password, but not a wrong one', async () => {
    setHash(bcrypt.hashSync(ADMIN.password, 4));
    expect((await login(` ${ADMIN.password} `)).status).toBe(200);
    expect((await login('wrong password here')).status).toBe(401);
  });
});
