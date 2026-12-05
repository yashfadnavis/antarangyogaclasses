import { describe, expect, it } from 'vitest';
import { buildWhatsAppLink, isValidWhatsApp, whatsAppMessage } from './whatsapp';

const text = (url: string) => decodeURIComponent(url.split('text=')[1]);

describe('isValidWhatsApp', () => {
  it('accepts international numbers in any common formatting', () => {
    expect(isValidWhatsApp('+91 98765 43210')).toBe(true);
    expect(isValidWhatsApp('919876543210')).toBe(true);
  });
  it('rejects missing, short or junk numbers', () => {
    expect(isValidWhatsApp(undefined)).toBe(false);
    expect(isValidWhatsApp('')).toBe(false);
    expect(isValidWhatsApp('123')).toBe(false);
    expect(isValidWhatsApp('call me')).toBe(false);
  });
});

describe('buildWhatsAppLink', () => {
  it('returns null when the number is not configured', () => {
    expect(buildWhatsAppLink({ number: undefined })).toBeNull();
    expect(buildWhatsAppLink({ number: '123' })).toBeNull();
  });

  it('uses wa.me with digits only', () => {
    const u = buildWhatsAppLink({ number: '+91 98765 43210', format: 'studio' })!;
    expect(u.startsWith('https://wa.me/919876543210?text=')).toBe(true);
  });

  it('writes a studio message', () => {
    const u = buildWhatsAppLink({ number: '919876543210', format: 'studio' })!;
    expect(text(u)).toContain('physical yoga classes');
  });

  it('writes an online message with program and trial intent', () => {
    const t = text(buildWhatsAppLink({ number: '919876543210', format: 'online', program: 'Morning Flow', intent: 'trial' })!);
    expect(t).toContain('online');
    expect(t).toContain('Morning Flow');
    expect(t).toContain('trial');
  });

  it('writes a general message without context', () => {
    expect(whatsAppMessage({})).toMatch(/^Hello Antarang/);
  });
});
