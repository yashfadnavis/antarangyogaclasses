import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { IMAGE_WIDTHS, images } from './images';

const publicDir = path.resolve(__dirname, '../../public');

describe('image registry', () => {
  it('every photo slot has all formats at every width its srcset requests', () => {
    const missing: string[] = [];
    for (const [slot, img] of Object.entries(images)) {
      if (!img.src) continue;
      const widths = IMAGE_WIDTHS.filter((w) => w <= (img.maxWidth ?? 1800));
      expect(widths.length, `${slot} has no usable widths`).toBeGreaterThan(0);
      for (const w of widths) for (const ext of ['avif', 'webp', 'jpg']) {
        const file = path.join(publicDir, `${img.src}-${w}.${ext}`);
        if (!existsSync(file)) missing.push(`${slot}: ${img.src}-${w}.${ext}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('every slot has meaningful alt text', () => {
    for (const [slot, img] of Object.entries(images)) expect(img.alt.length, slot).toBeGreaterThan(12);
  });

  it('uses only the owner\'s own photographs (no stock imagery)', () => {
    const stock = Object.entries(images).filter(([, img]) => img.src && !img.owned).map(([slot]) => slot);
    expect(stock).toEqual([]);
  });

  it('shows the real instructor portrait', () => {
    expect(images['instructor-lead'].owned).toBe(true);
    expect(images['instructor-megha'].owned).toBe(true);
  });

});
