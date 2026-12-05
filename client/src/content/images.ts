/**
 * Image registry. Each slot is a place in the design that needs a photograph.
 * `src` is the base path of an optimised set produced by tools/optimize-images.mjs:
 *   /images/<name>-<width>.{avif,webp,jpg}  for widths in IMAGE_WIDTHS.
 * Leave `src` undefined to render the branded placeholder.
 * `owned: false` marks licensed mood imagery that must never be described as the Antarang studio.
 */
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
};

export const images: Record<string, ImageSlot> = {
  'hero': { alt: 'A woman sits cross-legged in meditation, eyes closed, in soft morning light', ratio: 4 / 5, tone: 'sand' },
  'intro': { alt: 'Hands resting on the knees in a seated meditation posture', ratio: 1, tone: 'sand' },
  'studio': { alt: 'A yoga practice in a calm, daylit room', ratio: 3 / 4, tone: 'sand' },
  'studio-detail': { alt: 'Rolled yoga mats and cotton blankets ready for class', ratio: 4 / 5, tone: 'sand' },
  'online': { alt: 'A student following a live yoga class on a laptop at home', ratio: 1, tone: 'teal' },
  'approach': { alt: 'A practitioner breathing slowly in a seated posture', ratio: 3 / 4, tone: 'sand' },
  'instructor-lead': { alt: 'Portrait of the Antarang instructor', ratio: 4 / 5, tone: 'teal' },
  'atmos-1': { alt: 'Morning light falling across a wooden floor', ratio: 3 / 4, tone: 'sand' },
  'atmos-2': { alt: 'A student holding a standing balance', ratio: 4 / 5, tone: 'sand' },
  'atmos-3': { alt: 'Detail of hands in a mudra', ratio: 1, tone: 'sand' },
  'atmos-4': { alt: 'A group resting at the end of class', ratio: 16 / 10, tone: 'sand' },
  'program-foundations': { alt: 'A beginner learning a supported seated posture', ratio: 4 / 5, tone: 'sand' },
  'program-hatha': { alt: 'A student holding a steady standing posture', ratio: 4 / 5, tone: 'sand' },
  'program-vinyasa': { alt: 'A practitioner moving through a flowing sequence', ratio: 4 / 5, tone: 'sand' },
  'program-pranayama': { alt: 'A seated practitioner with eyes closed, breathing slowly', ratio: 4 / 5, tone: 'teal' },
  'program-private': { alt: 'A teacher gently guiding a student into a posture', ratio: 4 / 5, tone: 'sand' },
  'gallery-1': { alt: 'Yoga practice in natural light', ratio: 3 / 4, tone: 'sand' },
  'gallery-2': { alt: 'A quiet practice space', ratio: 16 / 10, tone: 'sand' },
  'gallery-3': { alt: 'Detail of a practice mat and props', ratio: 1, tone: 'sand' },
  'gallery-4': { alt: 'A standing posture held with calm focus', ratio: 3 / 4, tone: 'teal' },
  'gallery-5': { alt: 'Hands resting in meditation', ratio: 1, tone: 'sand' },
  'gallery-6': { alt: 'Students resting at the end of practice', ratio: 16 / 10, tone: 'sand' },
  'gallery-7': { alt: 'A seated twist in morning light', ratio: 3 / 4, tone: 'sand' },
  'gallery-8': { alt: 'A plant and soft shadows on a plaster wall', ratio: 1, tone: 'teal' },
  'final-cta': { alt: 'A practitioner seated in stillness at dusk', ratio: 3 / 4, tone: 'deep' },
};

export function getImage(slot: string): ImageSlot {
  return images[slot] ?? { alt: '', ratio: 4 / 5, tone: 'sand' };
}
