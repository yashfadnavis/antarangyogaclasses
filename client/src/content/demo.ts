/*
 * SAMPLE CONTENT: DEVELOPMENT ONLY.
 * Used when ANTARANG_DEMO_CONTENT=true so the layouts can be reviewed with realistic data.
 * None of this is real Antarang information. Every item is flagged `sample: true`
 * and the UI shows a "Sample" tag on it. Production builds refuse demo mode (see vite.config.ts).
 */
import type { Instructor, PricePlan, Program, ScheduleSlot } from './types';

const s = { status: 'confirmed' as const, sample: true };

export const demoPrograms: Program[] = [
  {
    ...s,
    slug: 'foundations',
    name: 'Foundations',
    summary: 'A slow, well-explained first step into yoga: posture, breath and rest.',
    description: [
      'Foundations is for anyone starting out or returning after a long break. Each class takes a small number of postures and teaches them properly, with time to ask questions.',
      'You will learn how to use your breath, how to adapt a pose to your body, and how to rest.',
    ],
    levels: ['beginner', 'returning'],
    durationMin: 60,
    formats: ['studio', 'online'],
    onlineFormats: ['live-group', 'on-demand'],
    approach: 'Slow pace, clear instruction, props for support, plenty of rest.',
    benefits: ['A safe starting point for a regular practice', 'Better awareness of posture and breath', 'Confidence to join other classes'],
    suitableFor: ['Complete beginners', 'People returning after a break', 'Anyone who prefers a gentle pace'],
    image: { slot: 'program-foundations' },
  },
  {
    ...s,
    slug: 'hatha',
    name: 'Hatha',
    summary: 'Traditional postures held with steady breath, building strength and balance.',
    description: [
      'A classical practice that moves between standing, seated and balancing postures, held for several breaths.',
      'Each class closes with breathing practice and relaxation.',
    ],
    levels: ['beginner', 'intermediate'],
    durationMin: 75,
    formats: ['studio', 'online'],
    onlineFormats: ['live-group', 'live-1to1'],
    approach: 'Steady holds, alignment cues and breath awareness.',
    benefits: ['Builds strength and stability', 'Develops balance and focus', 'Encourages a calmer breath'],
    suitableFor: ['Students with a little experience', 'Beginners who enjoy a steady pace'],
    image: { slot: 'program-hatha' },
  },
  {
    ...s,
    slug: 'vinyasa',
    name: 'Vinyasa Flow',
    summary: 'Breath-led sequences that move continuously, for a stronger, warming practice.',
    description: ['Postures linked into flowing sequences, each movement on an inhale or an exhale.', 'Expect to work hard and to finish with a long rest.'],
    levels: ['intermediate', 'experienced'],
    durationMin: 60,
    formats: ['studio'],
    approach: 'Continuous movement synchronised with breath, with options to make it harder or easier.',
    benefits: ['Builds stamina and strength', 'Develops coordination', 'A focused, moving meditation'],
    suitableFor: ['Regular practitioners', 'Experienced students'],
    image: { slot: 'program-vinyasa' },
  },
  {
    ...s,
    slug: 'pranayama-meditation',
    name: 'Pranayama & Meditation',
    summary: 'Breathing techniques and guided stillness, practised seated or lying down.',
    description: ['A quiet class for learning traditional breathing practices and simple meditation techniques you can use every day.'],
    levels: ['beginner', 'returning', 'intermediate', 'experienced'],
    durationMin: 45,
    formats: ['online'],
    onlineFormats: ['live-group', 'on-demand'],
    approach: 'Seated practice, clear guidance, no physical demands.',
    benefits: ['Tools to settle the mind', 'Greater awareness of breathing habits', 'A daily practice you can do anywhere'],
    suitableFor: ['All levels', 'Anyone who wants a quieter practice'],
    image: { slot: 'program-pranayama' },
  },
  {
    ...s,
    slug: 'private',
    name: 'One-to-one sessions',
    summary: 'A practice built around you, in the studio or live online.',
    description: ['Private sessions focus on your goals, experience and any limitations, at a time that suits you.'],
    levels: ['beginner', 'returning', 'intermediate', 'experienced'],
    durationMin: 60,
    formats: ['studio', 'online'],
    onlineFormats: ['live-1to1'],
    approach: 'Personal attention and a plan you can continue at home.',
    benefits: ['Fully personalised guidance', 'Flexible timing', 'Steady progress with feedback'],
    suitableFor: ['Anyone wanting individual attention', 'People with specific goals'],
    image: { slot: 'program-private' },
  },
];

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
