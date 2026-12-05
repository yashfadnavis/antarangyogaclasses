import { describe, expect, it } from 'vitest';
import { selectPrograms, selectSchedule, selectPricing, selectInstructors, selectTestimonials, getProgram } from './index';
import { business, isConfirmed } from './business';

describe('content integrity', () => {
  it('hides sample data when demo mode is off', () => {
    for (const list of [selectPrograms({ demo: false }), selectSchedule({ demo: false }), selectPricing({ demo: false }), selectInstructors({ demo: false }), selectTestimonials({ demo: false })]) {
      expect(list.every((i) => !i.sample)).toBe(true);
      expect(list.every((i) => i.status === 'confirmed')).toBe(true);
    }
  });

  it('includes clearly flagged samples in demo mode', () => {
    const programs = selectPrograms({ demo: true });
    expect(programs.some((p) => p.sample)).toBe(true);
    expect(programs.filter((p) => p.sample).every((p) => p.status === 'confirmed')).toBe(true);
  });

  it('never ships sample testimonials, even in demo mode', () => {
    expect(selectTestimonials({ demo: true }).some((t) => t.sample)).toBe(false);
  });

  it('resolves programs by slug only within the allowed set', () => {
    const sample = selectPrograms({ demo: true }).find((p) => p.sample)!;
    expect(getProgram(sample.slug, { demo: true })?.slug).toBe(sample.slug);
    expect(getProgram(sample.slug, { demo: false })).toBeUndefined();
  });

  it('keeps unconfirmed business facts pending', () => {
    expect(isConfirmed(business.address)).toBe(false);
    expect(isConfirmed(business.phone)).toBe(false);
    expect(isConfirmed(business.name)).toBe(true);
  });
});
