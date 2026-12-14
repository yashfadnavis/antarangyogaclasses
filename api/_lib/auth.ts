import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { timingSafeEqual } from 'node:crypto';
import { env, isProduction } from './env.js';
import { HttpError, assertSameOrigin, clientIp, hashIp, rateLimit } from './http.js';

const COOKIE = 'antarang_admin';
const SESSION_DAYS = 7;

function secret(): Uint8Array {
  const s = env().SESSION_SECRET && clean(env().SESSION_SECRET!);
  if (!s || s.length < 32) throw new HttpError(503, 'Admin login is not configured. Set SESSION_SECRET (32+ characters).');
  return new TextEncoder().encode(s);
}

function adminConfigured() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD_HASH } = env();
  return Boolean(ADMIN_EMAIL && ADMIN_PASSWORD_HASH);
}

/** Compare strings without leaking length/timing. */
function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

// Compared against when the email is wrong, so both paths take the same time (generated once per cold start).
let dummyHash: string | undefined;
const dummy = () => (dummyHash ??= bcrypt.hashSync('not-the-password', 12));

export async function verifyLogin(req: Request, email: string, password: string): Promise<boolean> {
  if (!adminConfigured()) throw new HttpError(503, 'Admin login is not configured. Set ADMIN_EMAIL and ADMIN_PASSWORD_HASH.');
  const ipHash = hashIp(clientIp(req));
  await rateLimit(`login:${ipHash}`, 8, 15 * 60_000, 'Too many sign-in attempts. Please wait 15 minutes and try again.');
  const emailOk = safeEqual(email.trim().toLowerCase(), clean(env().ADMIN_EMAIL!).toLowerCase());
  const passwordOk = await passwordMatches(password, emailOk ? clean(env().ADMIN_PASSWORD_HASH!) : dummy());
  return emailOk && passwordOk;
}

/** Values pasted into the hosting dashboard often carry stray spaces, line breaks or quote marks. */
const clean = (v: string) => v.trim().replace(/^(['"])(.*)\1$/s, '$2').trim();
const BCRYPT = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;
let warned = false;

/**
 * ADMIN_PASSWORD_HASH should be a bcrypt hash (npm run admin:hash). If the plain password was pasted there
 * instead, still accept it (compared in constant time) rather than locking the owner out, and log a warning.
 * A space typed by accident before or after the password is forgiven.
 */
async function passwordMatches(password: string, stored: string): Promise<boolean> {
  const tries = password === password.trim() ? [password] : [password, password.trim()];
  if (BCRYPT.test(stored)) {
    for (const t of tries) if (await bcrypt.compare(t, stored)) return true;
    return false;
  }
  if (!warned) {
    console.warn('[auth] ADMIN_PASSWORD_HASH is not a bcrypt hash; comparing it as a plain password. Run npm run admin:hash to store a hash instead.');
    warned = true;
  }
  await bcrypt.compare(password, dummy()); // keep the timing similar to the hashed path
  return tries.some((t) => safeEqual(t, stored));
}

export async function sessionCookie(email: string): Promise<string> {
  const token = await new SignJWT({ role: 'admin' })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(email)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secret());
  return cookie(token, SESSION_DAYS * 86400);
}

export function clearedCookie(): string {
  return cookie('', 0);
}

function cookie(value: string, maxAge: number) {
  return [`${COOKIE}=${value}`, 'Path=/', 'HttpOnly', 'SameSite=Strict', `Max-Age=${maxAge}`, isProduction() ? 'Secure' : ''].filter(Boolean).join('; ');
}

function readCookie(req: Request): string | undefined {
  const raw = req.headers.get('cookie') ?? '';
  for (const part of raw.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === COOKIE) return v.join('=');
  }
  return undefined;
}

export async function currentAdmin(req: Request): Promise<{ email: string } | null> {
  const token = readCookie(req);
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ['HS256'] });
    if (payload.role !== 'admin' || !payload.sub) return null;
    // Sessions end when the admin email is changed in settings.
    if (!safeEqual(payload.sub.toLowerCase(), (env().ADMIN_EMAIL ?? '').toLowerCase())) return null;
    return { email: payload.sub };
  } catch {
    return null;
  }
}

/** Guard for every admin endpoint. Mutations also require a same-origin request. */
export async function requireAdmin(req: Request) {
  const admin = await currentAdmin(req);
  if (!admin) throw new HttpError(401, 'Please sign in.');
  if (req.method !== 'GET') assertSameOrigin(req);
  return admin;
}

export const hashPassword = (password: string) => bcrypt.hash(password, 12);
