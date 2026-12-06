import { z } from 'zod';
import { clearedCookie, currentAdmin, sessionCookie, verifyLogin } from '../_lib/auth.js';
import { HttpError, assertSameOrigin, handle, json, readJson } from '../_lib/http.js';

const Login = z.object({ email: z.string().max(200), password: z.string().min(1).max(200) });

/** GET /api/admin/session: who is signed in. */
export const GET = handle(async (req) => {
  const admin = await currentAdmin(req);
  return json({ admin });
});

/** POST /api/admin/session: sign in. */
export const POST = handle(async (req) => {
  assertSameOrigin(req);
  const parsed = Login.safeParse(await readJson(req, 2048));
  if (!parsed.success) throw new HttpError(400, 'Enter your email and password.');
  const ok = await verifyLogin(req, parsed.data.email, parsed.data.password);
  if (!ok) throw new HttpError(401, 'That email and password do not match.');
  return json({ admin: { email: parsed.data.email.trim().toLowerCase() } }, 200, { 'Set-Cookie': await sessionCookie(parsed.data.email.trim().toLowerCase()) });
});

/** DELETE /api/admin/session: sign out. */
export const DELETE = handle(async (req) => {
  assertSameOrigin(req);
  return json({ admin: null }, 200, { 'Set-Cookie': clearedCookie() });
});
