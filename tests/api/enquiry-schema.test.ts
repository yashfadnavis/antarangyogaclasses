import { describe, it, expect } from 'vitest';
import { parseEnquiry, normalisePhone } from '../../api/_lib/enquiry-schema';

const base = { name: 'Asha', phone: '98765 43210', format: 'studio', consent: true, website: '', elapsedMs: 5000 };

describe('normalisePhone', () => {
  it('adds +91 to 10-digit Indian mobiles', () => expect(normalisePhone('98765 43210')).toBe('+919876543210'));
  it('handles a leading 0 on Indian mobiles', () => expect(normalisePhone('098765-43210')).toBe('+919876543210'));
  it('keeps international numbers', () => expect(normalisePhone('+44 7700 900123')).toBe('+447700900123'));
  it('rejects junk', () => expect(normalisePhone('12ab')).toBeNull());
  it('rejects too-short numbers', () => expect(normalisePhone('12345')).toBeNull());
});

describe('parseEnquiry', () => {
  it('accepts a minimal valid enquiry', () => {
    const r = parseEnquiry(base);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.phone).toBe('+919876543210');
  });

  it('requires name, phone, format, consent', () => {
    const r = parseEnquiry({ website: '', elapsedMs: 5000 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(['consent', 'format', 'name', 'phone']);
  });

  it('rejects an invalid phone with a helpful message', () => {
    const r = parseEnquiry({ ...base, phone: '123' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.phone).toMatch(/valid phone/i);
  });

  it('rejects bad email', () => expect(parseEnquiry({ ...base, email: 'nope' }).ok).toBe(false));
  it('treats empty email as absent', () => expect(parseEnquiry({ ...base, email: '' }).ok).toBe(true));

  it('requires onlineFormat when format is online', () => {
    const r = parseEnquiry({ ...base, format: 'online' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.onlineFormat).toBeTruthy();
    expect(parseEnquiry({ ...base, format: 'online', onlineFormat: 'live-group' }).ok).toBe(true);
  });

  it('rejects unknown enum values', () => {
    expect(parseEnquiry({ ...base, format: 'moon' }).ok).toBe(false);
    expect(parseEnquiry({ ...base, preferredTime: 'midnight' }).ok).toBe(false);
  });

  it('flags honeypot and time-trap as spam', () => {
    expect(parseEnquiry({ ...base, website: 'x' })).toMatchObject({ ok: false, spam: true });
    expect(parseEnquiry({ ...base, elapsedMs: 300 })).toMatchObject({ ok: false, spam: true });
  });

  it('strips control chars and caps length', () => {
    const r = parseEnquiry({ ...base, message: 'hi\u0000<script>' + 'a'.repeat(3000) });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.message!.length).toBe(1500);
      expect(r.data.message!.includes('\u0000')).toBe(false);
    }
  });

  it('ignores unknown fields', () => {
    const r = parseEnquiry({ ...base, isAdmin: true, status: 'enrolled' });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data).not.toHaveProperty('isAdmin');
    if (r.ok) expect(r.data).not.toHaveProperty('status');
  });
});
