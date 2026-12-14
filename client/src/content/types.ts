/**
 * Every business fact is either confirmed by the owner or pending.
 * Pending facts are never rendered as if they were real.
 */
export type FactStatus = 'confirmed' | 'pending';
export type Fact<T> = { status: 'confirmed'; value: T } | { status: 'pending'; value?: undefined; note?: string };

/** Items in collections carry their own status; `sample` marks development-only demo data. */
export type Publishable = { status: FactStatus; sample?: boolean };

export type Format = 'studio' | 'online';
export type OnlineFormat = 'live-group' | 'live-1to1' | 'on-demand';
export type Level = 'beginner' | 'returning' | 'intermediate' | 'experienced';

export type ImageRef = {
  /** Key into the image registry (content/images.ts). */
  slot: string;
};

/** A yoga program / service page. Created in the admin panel and stored in the database (shape of api/_lib/content.ts programDto). */
export type Program = Publishable & {
  id?: string;
  slug: string;
  name: string;
  summary: string;
  /** Sanitised HTML rendered from the admin's markdown. */
  bodyHtml: string;
  levels: Level[];
  durationMin?: number;
  formats: Format[];
  onlineFormats?: OnlineFormat[];
  approach: string;
  benefits: string[];
  suitableFor: string[];
  imageUrl?: string | null;
  imageAlt?: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  updatedAt?: string;
};

/** Blog post summary for listings (shape of postDto without body). */
export type PostSummary = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverUrl: string | null;
  coverAlt: string;
  tags: string[];
  author: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  publishedAt: string | null;
  updatedAt: string;
  readingMinutes: number;
};

export type Post = PostSummary & { bodyHtml: string };

export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type ScheduleSlot = Publishable & {
  id: string;
  day: Weekday;
  start: string; // "06:30"
  durationMin: number;
  programSlug: string;
  format: Format;
  instructorId?: string;
};

export type PricePlan = Publishable & {
  id: string;
  name: string;
  price: number;
  currency: 'INR';
  per: string; // "per class", "per month"
  format: Format | 'both';
  includes: string[];
  terms?: string;
  highlight?: boolean;
};

export type Instructor = Publishable & {
  id: string;
  name: string;
  role: string;
  intro: string[];
  philosophy?: string;
  qualifications: string[];
  experienceYears?: number;
  image: ImageRef;
};

export type Testimonial = Publishable & {
  id: string;
  quote: string;
  name: string;
  context?: string;
  /** Star rating from the review source (1-5). */
  rating?: number;
  /** Date as shown on Google, e.g. "25 Jun 2024". */
  date?: string;
  /** Language of the quote when not English (e.g. "hi"), for screen readers. */
  lang?: string;
  /** Where in Bhopal the reviewer is from, shown under the name. */
  area?: string;
  /** 'google' shows the Google mark: use only for reviews copied from our Google Business Profile. */
  source?: 'google';
  permissionConfirmed: boolean;
};

export type FaqItem = {
  id: string;
  question: string;
  /** General guidance that is true for any yoga class. */
  answer: string;
  /** Business facts the full answer depends on; if pending, the UI adds a "we'll confirm" note. */
  dependsOn?: (keyof import('./business').Business)[];
  group: 'Classes in Bhopal' | 'Getting started' | 'Studio' | 'Online' | 'Booking & policies';
  /** Show in the home page FAQ. */
  home?: boolean;
};

export type GalleryItem = { id: string; image: ImageRef; caption?: string; group?: string; layout?: 'tall' | 'wide' | 'square' };

export const LEVEL_LABEL: Record<Level, string> = {
  beginner: 'Beginner',
  returning: 'Returning',
  intermediate: 'Intermediate',
  experienced: 'Experienced',
};

export const FORMAT_LABEL: Record<Format, string> = { studio: 'In the studio', online: 'Online' };

export const ONLINE_FORMAT_LABEL: Record<OnlineFormat, string> = {
  'live-group': 'Live group class',
  'live-1to1': 'Live one-to-one',
  'on-demand': 'Recorded on demand',
};

export const WEEKDAYS: { key: Weekday; short: string; long: string }[] = [
  { key: 'mon', short: 'Mon', long: 'Monday' },
  { key: 'tue', short: 'Tue', long: 'Tuesday' },
  { key: 'wed', short: 'Wed', long: 'Wednesday' },
  { key: 'thu', short: 'Thu', long: 'Thursday' },
  { key: 'fri', short: 'Fri', long: 'Friday' },
  { key: 'sat', short: 'Sat', long: 'Saturday' },
  { key: 'sun', short: 'Sun', long: 'Sunday' },
];

/** "In the studio and online": labels joined into a sentence. */
export function formatList(formats: Format[]): string {
  return formats.map((f, i) => (i === 0 ? FORMAT_LABEL[f] : FORMAT_LABEL[f].toLowerCase())).join(' and ');
}

/* Pages the studio builds in the admin (api/_lib/content.ts → pageDto). */
export type PageBlock =
  | { id: string; type: 'text'; heading: string; bodyMd: string; bodyHtml?: string }
  | { id: string; type: 'image'; url: string; alt: string; caption: string }
  | { id: string; type: 'imageText'; heading: string; bodyMd: string; bodyHtml?: string; url: string; alt: string; imageSide: 'left' | 'right' }
  | { id: string; type: 'cta'; heading: string; text: string; action: 'book' | 'call' | 'whatsapp' | 'link'; label: string; href: string }
  | { id: string; type: 'faq'; heading: string; items: { q: string; a: string }[] }
  | { id: string; type: 'gallery'; heading: string; images: { url: string; alt: string }[] };

export type PageSummary = {
  id: string;
  slug: string;
  title: string;
  intro: string;
  heroUrl: string | null;
  heroAlt: string;
  showIn: 'none' | 'menu' | 'footer';
  navLabel: string;
  sortOrder: number;
  seoTitle: string | null;
  seoDescription: string;
  updatedAt: string;
};

export type CustomPage = PageSummary & { blocks: PageBlock[] };
