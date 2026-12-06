/**
 * Creates the ADMIN_PASSWORD_HASH and a SESSION_SECRET for Vercel's environment variables.
 * Usage: npm run admin:hash -- "a long password you will remember"
 */
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';

const password = process.argv[2];
if (!password || password.length < 12) {
  console.error('Usage: npm run admin:hash -- "your password"  (at least 12 characters; a short phrase is best)');
  process.exit(1);
}
const hash = await bcrypt.hash(password, 12);
console.log('\nAdd these to Vercel → Project → Settings → Environment Variables (Production):\n');
console.log(`ADMIN_PASSWORD_HASH=${hash}`);
console.log(`SESSION_SECRET=${randomBytes(32).toString('hex')}`);
console.log('\nAlso set ADMIN_EMAIL to the email you will sign in with. Never share or commit these values.\n');
