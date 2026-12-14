import { faq, gallery, instructors, pricing, schedule, testimonials } from './collections';
import { demoInstructors, demoPricing, demoSchedule } from './demo';
import type { Format, Level, Program, Publishable } from './types';

export * from './types';
export { business, isConfirmed, factValue } from './business';
export { faq, gallery };
export { ContentProvider, usePrograms, useProgram, usePosts, usePost, usePages, usePage, usePageLinks, readEmbeddedData, type InitialData } from './store';

type Opts = { demo?: boolean };

/** Demo content is enabled only by an explicit flag in development; see vite.config.ts. */
export const DEMO_MODE = import.meta.env.ANTARANG_DEMO_CONTENT === 'true';

const resolve = (o?: Opts) => o?.demo ?? DEMO_MODE;

function publishable<T extends Publishable>(real: T[], demo: T[], o?: Opts): T[] {
  const confirmed = real.filter((i) => i.status === 'confirmed' && !i.sample);
  if (!resolve(o)) return confirmed;
  // In demo mode, samples fill in only where no confirmed content exists yet.
  return confirmed.length ? confirmed : demo;
}

/* Programs and journal posts live in the database (admin panel): see ./store.tsx. */
export const selectSchedule = (o?: Opts) => publishable(schedule, demoSchedule, o);
export const selectPricing = (o?: Opts) => publishable(pricing, demoPricing, o);
export const selectInstructors = (o?: Opts) => publishable(instructors, demoInstructors, o);
/** Testimonials are never sampled: no invented student voices, even in development. */
export const selectTestimonials = (_o?: Opts) =>
  testimonials.filter((t) => t.status === 'confirmed' && t.permissionConfirmed && !t.sample && t.name.trim() && t.quote.trim());
/** Review slots still waiting for their text (development preview only). */
export const pendingReviewSlots = () => testimonials.filter((t) => t.status === 'pending');

export function filterPrograms(list: Program[], f: { format?: Format; level?: Level }): Program[] {
  return list.filter((p) => (!f.format || p.formats.includes(f.format)) && (!f.level || p.levels.includes(f.level)));
}
