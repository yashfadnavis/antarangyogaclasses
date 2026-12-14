/**
 * Image registry. Each slot is a place in the design that needs a photograph.
 * `src` is the base path of an optimised set produced by tools/import-real-photos.mjs:
 *   /images/<name>-<width>.{avif,webp,jpg}  for widths in IMAGE_WIDTHS.
 * Leave `src` undefined to render the branded placeholder.
 * Every photo on the site is the owner's own (`owned: true`): real classes, students and home sessions in Bhopal.
 */
import generated from './images.generated.json';

export const IMAGE_WIDTHS = [480, 800, 1200, 1800] as const;

export type ImageSlot = {
  alt: string;
  /** width / height of the intended crop */
  ratio: number;
  src?: string;
  /** Largest width generated for this image. */
  maxWidth?: number;
  focal?: string; // CSS object-position
  owned?: boolean;
  credit?: string;
  tone?: 'sand' | 'teal' | 'deep';
  /** Gallery filter group. */
  category?: string;
};

export const images: Record<string, ImageSlot> = {
  'hero': { alt: 'A man and a woman practising alternate-nostril breathing on their mats in the studio', ratio: 4 / 5, tone: 'sand' },
  'intro': { alt: 'Two students practising a breathing exercise together in the studio', ratio: 1, tone: 'sand' },
  'studio': { alt: 'Three students in pigeon pose on their mats in the Antarang studio', ratio: 3 / 4, tone: 'sand' },
  'studio-detail': { alt: 'The empty Antarang studio hall with its painted walls and open floor', ratio: 4 / 5, tone: 'sand' },
  'online': { alt: 'Two students meditating on a live group video class on a phone', ratio: 3 / 5, tone: 'teal' },
  'approach': { alt: 'A student stretching his arms straight overhead on a blue mat in the studio', ratio: 3 / 4, tone: 'sand' },
  'instructor-lead': { alt: 'Instructor Yash Fadnavis in a crow-pose squat in front of the painted Om mural in the studio', ratio: 4 / 5, tone: 'teal' },
  'instructor-megha': { alt: 'Founder and teacher Megha Fadnavis seated in a yoga twist on a purple mat in the studio, in front of the Om mural', ratio: 4 / 5, tone: 'teal' },
  'atmos-1': { alt: 'A student balancing in tree pose with palms joined at his chest', ratio: 3 / 4, tone: 'sand' },
  'atmos-2': { alt: 'A young man balancing in tree pose with his arms overhead on a balcony', ratio: 4 / 5, tone: 'sand' },
  'atmos-3': { alt: 'A woman practising alternate-nostril breathing while seated at home', ratio: 1, tone: 'sand' },
  'atmos-4': { alt: 'Students resting on mats on the grass during a morning class in a Bhopal park', ratio: 16 / 10, tone: 'sand' },
  'program-foundations': { alt: 'A man stretching his arms overhead during a session at home', ratio: 4 / 5, tone: 'sand' },
  'program-hatha': { alt: 'A man balancing in tree pose in the studio', ratio: 4 / 5, tone: 'sand' },
  'program-vinyasa': { alt: 'A young man in cobra pose on a pink mat', ratio: 4 / 5, tone: 'sand' },
  'program-pranayama': { alt: 'An elderly man practising a breathing exercise while seated on a chair', ratio: 4 / 5, tone: 'teal' },
  'program-private': { alt: 'A man in a seated stretch on a floor mat during a one-to-one home session', ratio: 4 / 5, tone: 'sand' },
  'service-back-pain': { alt: 'A young man lifting into cobra pose to strengthen his back', ratio: 4 / 3, tone: 'sand' },
  'service-diabetes': { alt: 'An elderly couple doing seated arm exercises during a home session', ratio: 4 / 3, tone: 'sand' },
  'service-home-trainer': { alt: 'An elderly couple stretching their arms overhead with a personal trainer at home', ratio: 4 / 3, tone: 'teal' },
  'service-weight-loss': { alt: 'A young man in a standing side stretch on his balcony', ratio: 4 / 3, tone: 'sand' },
  'service-kids': { alt: 'A young boy reaching for his toes in a seated forward stretch', ratio: 4 / 3, tone: 'sand' },
  'service-stress': { alt: 'Two students in a calm seated breathing practice in the studio', ratio: 4 / 3, tone: 'teal' },
  'final-cta': { alt: 'A man seated cross-legged with his palms joined above his head on a rooftop at dusk', ratio: 3 / 4, tone: 'deep' },
};

type Generated = Record<string, Partial<Pick<ImageSlot, 'src' | 'maxWidth' | 'owned' | 'credit' | 'alt' | 'ratio' | 'category'>>>;

/**
 * Photos processed by tools/import-real-photos.mjs fill their slots. Slots defined above keep their alt text and crop;
 * slots only in the manifest (gallery photos, banner slides) bring their own alt, ratio and category.
 */
for (const [slot, g] of Object.entries(generated as Generated)) {
  const base = images[slot];
  images[slot] = base
    ? { ...base, src: g.src, maxWidth: g.maxWidth, owned: g.owned, credit: g.credit }
    : { alt: g.alt ?? '', ratio: g.ratio ?? 4 / 5, src: g.src, maxWidth: g.maxWidth, owned: g.owned, credit: g.credit, category: g.category, tone: 'sand' };
}

/** All slots with a given prefix, in order (gallery-01, gallery-02, ...). */
export function slotsWithPrefix(prefix: string): string[] {
  return Object.keys(images)
    .filter((k) => k.startsWith(prefix) && images[k].src)
    .sort();
}

export function getImage(slot: string): ImageSlot {
  return images[slot] ?? { alt: '', ratio: 4 / 5, tone: 'sand' };
}
