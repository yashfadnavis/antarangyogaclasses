import { faq, gallery, instructors, pricing, programs, schedule, testimonials } from './collections';
import { demoInstructors, demoPricing, demoPrograms, demoSchedule } from './demo';
import type { Format, Level, Program, Publishable } from './types';

export * from './types';
export { business, isConfirmed, factValue } from './business';
export { faq, gallery };

type Opts = { demo?: boolean };

/** Demo content is enabled only by an explicit build flag; see vite.config.ts. */
export const DEMO_MODE = import.meta.env.ANTARANG_DEMO_CONTENT === 'true';

const resolve = (o?: Opts) => o?.demo ?? DEMO_MODE;

function publishable<T extends Publishable>(real: T[], demo: T[], o?: Opts): T[] {
  const confirmed = real.filter((i) => i.status === 'confirmed' && !i.sample);
  if (!resolve(o)) return confirmed;
  // In demo mode, samples fill in only where no confirmed content exists yet.
  return confirmed.length ? confirmed : demo;
}

export const selectPrograms = (o?: Opts) => publishable(programs, demoPrograms, o);
export const selectSchedule = (o?: Opts) => publishable(schedule, demoSchedule, o);
export const selectPricing = (o?: Opts) => publishable(pricing, demoPricing, o);
export const selectInstructors = (o?: Opts) => publishable(instructors, demoInstructors, o);
/** Testimonials are never sampled: no invented student voices, even in development. */
export const selectTestimonials = (_o?: Opts) =>
  testimonials.filter((t) => t.status === 'confirmed' && t.permissionConfirmed && !t.sample);

export const getProgram = (slug: string | undefined, o?: Opts): Program | undefined =>
  slug ? selectPrograms(o).find((p) => p.slug === slug) : undefined;

export function filterPrograms(list: Program[], f: { format?: Format; level?: Level }): Program[] {
  return list.filter((p) => (!f.format || p.formats.includes(f.format)) && (!f.level || p.levels.includes(f.level)));
}
