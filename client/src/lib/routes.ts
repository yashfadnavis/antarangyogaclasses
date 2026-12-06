export const NAV = [
  { to: '/our-story', label: 'Our Story' },
  { to: '/programs', label: 'Programs' },
  { to: '/studio', label: 'Studio' },
  { to: '/online', label: 'Online' },
  { to: '/schedule', label: 'Schedule & Pricing' },
  { to: '/contact', label: 'Contact' },
] as const;

export const SECONDARY_NAV = [
  { to: '/instructors', label: 'Instructors' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/blog', label: 'Journal' },
  { to: '/faq', label: 'FAQ' },
] as const;

/** Every prerendered route (used by tools/prerender.mjs and the sitemap). */
export const STATIC_ROUTES = [
  '/',
  '/our-story',
  '/programs',
  '/studio',
  '/online',
  '/schedule',
  '/instructors',
  '/gallery',
  '/contact',
  '/faq',
  '/privacy',
  '/terms',
];

export type EnquiryParams = {
  format?: 'studio' | 'online';
  program?: string;
  intent?: 'trial' | 'enquiry' | 'registration';
  online?: 'live-group' | 'live-1to1' | 'on-demand';
};

/** Link to the contact form, prefilled with context. */
export function enquiryPath(p: EnquiryParams = {}): string {
  const q = new URLSearchParams();
  if (p.format) q.set('format', p.format);
  if (p.online) q.set('online', p.online);
  if (p.program) q.set('program', p.program);
  if (p.intent) q.set('intent', p.intent);
  const s = q.toString();
  return `/contact${s ? `?${s}` : ''}#enquire`;
}
