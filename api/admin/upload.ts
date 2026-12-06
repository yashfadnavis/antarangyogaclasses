import { put } from '@vercel/blob';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { requireAdmin } from '../_lib/auth.js';
import { env, isProduction } from '../_lib/env.js';
import { HttpError, handle, json } from '../_lib/http.js';

const MAX_BYTES = 4 * 1024 * 1024; // Vercel function request bodies are capped at 4.5 MB; the admin resizes images first.
const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif' };

/** Checks the file really is the image type it claims (magic bytes), so nothing else can be uploaded. */
function sniff(buf: Uint8Array): string | null {
  const b = (i: number) => buf[i];
  if (b(0) === 0xff && b(1) === 0xd8 && b(2) === 0xff) return 'image/jpeg';
  if (b(0) === 0x89 && b(1) === 0x50 && b(2) === 0x4e && b(3) === 0x47) return 'image/png';
  if (String.fromCharCode(...buf.slice(0, 4)) === 'RIFF' && String.fromCharCode(...buf.slice(8, 12)) === 'WEBP') return 'image/webp';
  if (String.fromCharCode(...buf.slice(4, 12)).startsWith('ftypavi')) return 'image/avif';
  return null;
}

/** POST /api/admin/upload — multipart form with a single "file". Returns { url }. */
export const POST = handle(async (req) => {
  await requireAdmin(req);
  if (Number(req.headers.get('content-length') ?? 0) > MAX_BYTES + 64 * 1024) throw new HttpError(413, 'Image is too large. Please use an image under 4 MB.');
  const form = await req.formData();
  const file = form.get('file');
  if (!(file instanceof File)) throw new HttpError(400, 'Choose an image to upload.');
  if (file.size > MAX_BYTES) throw new HttpError(413, 'Image is too large. Please use an image under 4 MB.');
  const buf = new Uint8Array(await file.arrayBuffer());
  const type = sniff(buf);
  if (!type) throw new HttpError(415, 'Only JPEG, PNG, WebP or AVIF images can be uploaded.');

  const base = (file.name.replace(/\.[^.]+$/, '') || 'image').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'image';
  const name = `uploads/${new Date().toISOString().slice(0, 7)}/${base}.${TYPES[type]}`;

  if (env().BLOB_READ_WRITE_TOKEN) {
    const blob = await put(name, Buffer.from(buf), { access: 'public', contentType: type, addRandomSuffix: true, cacheControlMaxAge: 31536000 });
    return json({ url: blob.url }, 201);
  }
  if (isProduction()) throw new HttpError(503, 'Image uploads are not configured. Connect a Vercel Blob store to the project.');
  // Local development fallback: save next to the client so Vite serves it.
  const unique = name.replace(/(\.\w+)$/, `-${Date.now().toString(36)}$1`);
  const target = path.join(process.env.ANTARANG_REPO_ROOT ?? process.cwd(), 'client', 'public', unique);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, buf);
  return json({ url: `/${unique}` }, 201);
});
