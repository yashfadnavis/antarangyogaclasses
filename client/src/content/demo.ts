/*
 * SAMPLE CONTENT: DEVELOPMENT ONLY.
 * Used when ANTARANG_DEMO_CONTENT=true so the layouts can be reviewed with realistic data.
 * None of this is real Antarang information. Every item is flagged `sample: true`
 * and the UI shows a "Sample" tag on it. Production builds refuse demo mode (see vite.config.ts).
 */
// Sample programs and a sample article are seeded into the local database instead: npm run db:seed (tools/seed-dev.ts).
import type { Instructor, PricePlan, ScheduleSlot } from './types';

const s = { status: 'confirmed' as const, sample: true };

export const demoSchedule: ScheduleSlot[] = [
  { ...s, id: 'd1', day: 'mon', start: '06:30', durationMin: 60, programSlug: 'foundations', format: 'studio' },
  { ...s, id: 'd2', day: 'mon', start: '18:30', durationMin: 75, programSlug: 'hatha', format: 'online' },
  { ...s, id: 'd3', day: 'tue', start: '07:00', durationMin: 60, programSlug: 'vinyasa', format: 'studio' },
  { ...s, id: 'd4', day: 'wed', start: '06:30', durationMin: 60, programSlug: 'foundations', format: 'online' },
  { ...s, id: 'd5', day: 'wed', start: '19:00', durationMin: 45, programSlug: 'pranayama-meditation', format: 'online' },
  { ...s, id: 'd6', day: 'thu', start: '07:00', durationMin: 75, programSlug: 'hatha', format: 'studio' },
  { ...s, id: 'd7', day: 'fri', start: '18:30', durationMin: 60, programSlug: 'vinyasa', format: 'studio' },
  { ...s, id: 'd8', day: 'sat', start: '08:00', durationMin: 75, programSlug: 'hatha', format: 'studio' },
  { ...s, id: 'd9', day: 'sun', start: '08:30', durationMin: 45, programSlug: 'pranayama-meditation', format: 'online' },
];

export const demoPricing: PricePlan[] = [
  { ...s, id: 'p-trial', name: 'Trial class', price: 0, currency: 'INR', per: 'first class', format: 'both', includes: ['One class of your choice', 'A short conversation about your goals'], highlight: true },
  { ...s, id: 'p-drop', name: 'Single class', price: 500, currency: 'INR', per: 'per class', format: 'both', includes: ['Any group class'] },
  { ...s, id: 'p-studio-month', name: 'Studio monthly', price: 3500, currency: 'INR', per: 'per month', format: 'studio', includes: ['Unlimited studio group classes'], terms: 'Valid 30 days from first class.' },
  { ...s, id: 'p-online-month', name: 'Online monthly', price: 2500, currency: 'INR', per: 'per month', format: 'online', includes: ['Unlimited live group classes', 'On-demand library'], terms: 'Valid 30 days from activation.' },
];

export const demoInstructors: Instructor[] = [
  {
    ...s,
    id: 'lead',
    name: 'Instructor name',
    role: 'Founder and lead teacher',
    intro: [
      'This is where the instructor introduces themselves in their own words: how they came to yoga, what their classes feel like, and who they love teaching.',
    ],
    philosophy: 'A sentence that captures how this teacher approaches practice.',
    qualifications: ['Qualification to be confirmed by the owner'],
    image: { slot: 'instructor-lead' },
  },
];
