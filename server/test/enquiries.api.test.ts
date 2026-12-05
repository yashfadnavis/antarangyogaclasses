import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { Enquiry } from '../src/models/Enquiry.js';

let mongo: MongoMemoryServer;
const app = createApp({ rateLimit: { windowMs: 60_000, max: 1000 } });
const base = { name: 'Asha', phone: '98765 43210', format: 'studio', consent: true, website: '', elapsedMs: 5000 };

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});
beforeEach(async () => {
  if (mongoose.connection.readyState !== 1) await mongoose.connect(mongo.getUri());
  await Enquiry.deleteMany({});
});

describe('GET /api/health', () => {
  it('reports db state and sets security headers', async () => {
    const r = await request(app).get('/api/health');
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ ok: true, db: 'up' });
    expect(r.headers['x-content-type-options']).toBe('nosniff');
    expect(r.headers['x-powered-by']).toBeUndefined();
  });
});

describe('POST /api/enquiries', () => {
  it('201 on valid enquiry and persists normalised data', async () => {
    const r = await request(app).post('/api/enquiries').send({ ...base, source: '/studio' });
    expect(r.status).toBe(201);
    expect(r.body.id).toMatch(/^[a-f0-9]{24}$/);
    const doc = await Enquiry.findById(r.body.id).lean();
    expect(doc).toMatchObject({ name: 'Asha', phone: '+919876543210', format: 'studio', status: 'new', source: '/studio' });
    expect(doc!.ipHash).toMatch(/^[a-f0-9]{64}$/);
  });

  it('400 with field errors', async () => {
    const r = await request(app).post('/api/enquiries').send({ website: '', elapsedMs: 5000 });
    expect(r.status).toBe(400);
    expect(r.body.errors.name).toBeTruthy();
    expect(r.body.errors.phone).toBeTruthy();
  });

  it('silently accepts spam without storing it', async () => {
    const r = await request(app).post('/api/enquiries').send({ ...base, website: 'http://bot' });
    expect(r.status).toBe(201);
    expect(await Enquiry.countDocuments()).toBe(0);
  });

  it('returns duplicate for same phone+format within 10 minutes', async () => {
    await request(app).post('/api/enquiries').send(base);
    const r = await request(app).post('/api/enquiries').send(base);
    expect(r.status).toBe(200);
    expect(r.body.duplicate).toBe(true);
    expect(await Enquiry.countDocuments()).toBe(1);
  });

  it('does not let clients set status', async () => {
    const r = await request(app).post('/api/enquiries').send({ ...base, status: 'enrolled' });
    const doc = await Enquiry.findById(r.body.id).lean();
    expect(doc!.status).toBe('new');
  });

  it('stores script payloads as inert text', async () => {
    const payload = '<img src=x onerror=alert(1)>';
    const r = await request(app).post('/api/enquiries').send({ ...base, message: payload });
    expect(r.headers['content-type']).toMatch(/application\/json/);
    const doc = await Enquiry.findById(r.body.id).lean();
    expect(doc!.message).toBe(payload);
  });

  it('413 on oversized body', async () => {
    const r = await request(app).post('/api/enquiries').send({ ...base, message: 'a'.repeat(20000) });
    expect(r.status).toBe(413);
  });

  it('400 on malformed JSON without leaking internals', async () => {
    const r = await request(app).post('/api/enquiries').set('Content-Type', 'application/json').send('{"name":');
    expect(r.status).toBe(400);
    expect(JSON.stringify(r.body)).not.toMatch(/at .*\.js/);
  });

  it('503 when the database is unavailable', async () => {
    await mongoose.disconnect();
    const r = await request(app).post('/api/enquiries').send(base);
    expect(r.status).toBe(503);
    expect(r.body.error).toMatch(/temporarily/i);
    const h = await request(app).get('/api/health');
    expect(h.body.db).toBe('down');
  });
});

describe('rate limiting', () => {
  it('429 after the limit is exceeded', async () => {
    const limited = createApp({ rateLimit: { windowMs: 60_000, max: 2 } });
    await request(limited).post('/api/enquiries').send({ ...base, phone: '9000000001' });
    await request(limited).post('/api/enquiries').send({ ...base, phone: '9000000002' });
    const r = await request(limited).post('/api/enquiries').send({ ...base, phone: '9000000003' });
    expect(r.status).toBe(429);
    expect(r.body.error).toBeTruthy();
  });
});

describe('unknown api routes', () => {
  it('404 json', async () => {
    const r = await request(app).get('/api/nope');
    expect(r.status).toBe(404);
    expect(r.body.error).toBeTruthy();
  });
});
