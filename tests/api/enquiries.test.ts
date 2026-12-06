import { beforeAll, describe, expect, it } from 'vitest';
import { req, setupTestEnv, loginCookie } from './helpers';

setupTestEnv();
const { POST } = await import('../../api/enquiries');
const admin = await import('../../api/admin/enquiries');
const { query } = await import('../../api/_lib/db');

const base = { name: 'Asha', phone: '98765 43210', format: 'studio', consent: true, website: '', elapsedMs: 5000 };
const phone = () => `9${String(Math.floor(Math.random() * 1e9)).padStart(9, '0')}`;

describe('POST /api/enquiries', () => {
  it('201, persists normalised data, reports email not configured', async () => {
    const p = phone();
    const res = await POST(req('POST', '/api/enquiries', { ...base, phone: p, source: '/studio' }));
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.emailed).toBe(false);
    const [row] = await query<Record<string, unknown>>('SELECT * FROM enquiries WHERE id = ?', [body.id]);
    expect(row).toMatchObject({ name: 'Asha', phone: `+91${p}`, format: 'studio', status: 'new', source: '/studio' });
    expect(String(row.ip_hash)).toMatch(/^[a-f0-9]{64}$/);
  });

  it('400 with field errors', async () => {
    const res = await POST(req('POST', '/api/enquiries', { website: '', elapsedMs: 5000 }));
    expect(res.status).toBe(400);
    expect((await res.json()).errors.name).toBeTruthy();
  });

  it('accepts spam silently without storing it', async () => {
    const before = (await query<{ n: number }>('SELECT COUNT(*) n FROM enquiries'))[0].n;
    const res = await POST(req('POST', '/api/enquiries', { ...base, website: 'http://bot' }));
    expect(res.status).toBe(201);
    expect((await query<{ n: number }>('SELECT COUNT(*) n FROM enquiries'))[0].n).toBe(before);
  });

  it('recognises a duplicate within 10 minutes', async () => {
    const p = phone();
    await POST(req('POST', '/api/enquiries', { ...base, phone: p }));
    const res = await POST(req('POST', '/api/enquiries', { ...base, phone: p }));
    expect(res.status).toBe(200);
    expect((await res.json()).duplicate).toBe(true);
  });

  it('ignores client-supplied status and stores script text inert', async () => {
    const res = await POST(req('POST', '/api/enquiries', { ...base, phone: phone(), status: 'enrolled', message: '<img src=x onerror=alert(1)>' }));
    const { id } = await res.json();
    const [row] = await query<Record<string, unknown>>('SELECT status, message FROM enquiries WHERE id = ?', [id]);
    expect(row).toMatchObject({ status: 'new', message: '<img src=x onerror=alert(1)>' });
  });

  it('413 on oversized body and 400 on malformed JSON', async () => {
    expect((await POST(req('POST', '/api/enquiries', { ...base, message: 'a'.repeat(20000) }))).status).toBe(413);
    const bad = await POST(req('POST', '/api/enquiries', '{"name":'));
    expect(bad.status).toBe(400);
    expect(JSON.stringify(await bad.json())).not.toMatch(/at .*\.(js|ts)/);
  });

  it('429 after the per-IP limit', async () => {
    process.env.ENQUIRY_RATE_LIMIT_MAX = '2';
    (await import('../../api/_lib/env')).resetEnv();
    const h = { 'x-forwarded-for': '192.168.1.77' };
    await POST(req('POST', '/api/enquiries', { ...base, phone: phone() }, h));
    await POST(req('POST', '/api/enquiries', { ...base, phone: phone() }, h));
    const res = await POST(req('POST', '/api/enquiries', { ...base, phone: phone() }, h));
    expect(res.status).toBe(429);
    process.env.ENQUIRY_RATE_LIMIT_MAX = '100';
    (await import('../../api/_lib/env')).resetEnv();
  });
});

describe('admin enquiries', () => {
  let cookie = '';
  beforeAll(async () => {
    cookie = await loginCookie();
  });

  it('requires a session', async () => {
    expect((await admin.GET(req('GET', '/api/admin/enquiries'))).status).toBe(401);
  });

  it('lists with counts, updates status, exports safe CSV', async () => {
    const list = await (await admin.GET(req('GET', '/api/admin/enquiries', undefined, { cookie }))).json();
    expect(list.total).toBeGreaterThan(0);
    const id = list.items[0].id;
    const patched = await admin.PATCH(req('PATCH', `/api/admin/enquiries?id=${id}`, { status: 'contacted', notes: 'Called, coming Monday' }, { cookie, origin: 'https://antarang.example' }));
    expect(patched.status).toBe(200);
    const contacted = await (await admin.GET(req('GET', '/api/admin/enquiries?status=contacted', undefined, { cookie }))).json();
    expect(contacted.items.map((i: { id: string }) => i.id)).toContain(id);

    await POST(req('POST', '/api/enquiries', { ...base, phone: phone(), name: '=HYPERLINK("evil")' }));
    const csv = await (await admin.GET(req('GET', '/api/admin/enquiries?format=csv', undefined, { cookie }))).text();
    expect(csv).toContain(`"'=HYPERLINK(""evil"")"`);
  });

  it('rejects cross-origin mutations even with a valid cookie', async () => {
    const res = await admin.PATCH(req('PATCH', '/api/admin/enquiries?id=x', { status: 'closed' }, { cookie, origin: 'https://evil.example' }));
    expect(res.status).toBe(403);
  });
});
