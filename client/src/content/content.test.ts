import { describe, expect, it } from 'vitest';
import { filterPrograms, selectInstructors, selectPricing, selectSchedule, selectTestimonials, type Program } from './index';
import { business, isConfirmed } from './business';

describe('content integrity', () => {
  it('hides sample data when demo mode is off', () => {
    for (const list of [selectSchedule({ demo: false }), selectPricing({ demo: false }), selectInstructors({ demo: false }), selectTestimonials({ demo: false })]) {
      expect(list.every((i) => !i.sample)).toBe(true);
      expect(list.every((i) => i.status === 'confirmed')).toBe(true);
    }
  });

  it('includes clearly flagged samples in demo mode', () => {
    const slots = selectSchedule({ demo: true });
    expect(slots.some((s) => s.sample)).toBe(true);
  });

  it('never ships sample testimonials, even in demo mode', () => {
    expect(selectTestimonials({ demo: true }).some((t) => t.sample)).toBe(false);
  });

  it('keeps unconfirmed business facts pending', () => {
    expect(isConfirmed(business.trialOffer)).toBe(false);
    expect(isConfirmed(business.openingHours)).toBe(false);
    expect(isConfirmed(business.phone)).toBe(true);
    expect(isConfirmed(business.name)).toBe(true);
  });

  it('filters programs by format and level', () => {
    const base = { status: 'confirmed' as const, summary: '', bodyHtml: '', approach: '', benefits: [], suitableFor: [] };
    const list: Program[] = [
      { ...base, slug: 'a', name: 'A', levels: ['beginner'], formats: ['studio'] },
      { ...base, slug: 'b', name: 'B', levels: ['experienced'], formats: ['online'] },
    ];
    expect(filterPrograms(list, { format: 'online' }).map((p) => p.slug)).toEqual(['b']);
    expect(filterPrograms(list, { level: 'beginner' }).map((p) => p.slug)).toEqual(['a']);
  });
});
