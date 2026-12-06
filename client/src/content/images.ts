/**
 * Image registry. Each slot is a place in the design that needs a photograph.
 * `src` is the base path of an optimised set produced by tools/optimize-images.mjs:
 *   /images/<name>-<width>.{avif,webp,jpg}  for widths in IMAGE_WIDTHS.
 * Leave `src` undefined to render the branded placeholder.
 * `owned: false` marks licensed mood imagery that must never be described as the Antarang studio.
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
};

export const images: Record<string, ImageSlot> = {
  'hero': { alt: 'A woman sits cross-legged on a rock by the sea, seen from behind, in quiet meditation', ratio: 4 / 5, tone: 'sand' },
  'intro': { alt: 'A woman sits in a calm cross-legged meditation posture with her hands resting on her knees', ratio: 1, tone: 'sand' },
  'studio': { alt: 'Students practising together on mats in a bright, high-ceilinged studio', ratio: 3 / 4, tone: 'sand' },
  'studio-detail': { alt: 'Rolled yoga mats and cotton blankets ready for class', ratio: 4 / 5, tone: 'sand' },
  'online': { alt: 'A mother sits cross-legged on her mat at home while her baby sits beside an open laptop', ratio: 1, tone: 'teal' },
  'approach': { alt: 'A woman with her arms raised overhead beside a lake, among trees', ratio: 3 / 4, tone: 'sand' },
  'instructor-lead': { alt: 'Portrait of the Antarang instructor', ratio: 4 / 5, tone: 'teal' },
  'atmos-1': { alt: 'A potted plant in soft window light, with a thin trail of incense smoke', ratio: 3 / 4, tone: 'sand' },
  'atmos-2': { alt: 'A man balancing on one leg with an arm raised, on a rock by the sea', ratio: 4 / 5, tone: 'sand' },
  'atmos-3': { alt: 'Incense sticks with a thin trail of smoke', ratio: 1, tone: 'sand' },
  'atmos-4': { alt: 'Historic photograph of the arched colonnade of the Moti Masjid in Agra Fort', ratio: 16 / 10, tone: 'sand' },
  'program-foundations': { alt: 'An older man stretching his arms wide outdoors', ratio: 4 / 5, tone: 'sand' },
  'program-hatha': { alt: 'A woman balancing in tree pose between rows of vines', ratio: 4 / 5, tone: 'sand' },
  'program-vinyasa': { alt: 'A woman holding a standing balance with one leg lifted behind her, in warm evening light', ratio: 4 / 5, tone: 'sand' },
  'program-pranayama': { alt: 'A woman seated with her palms joined above her head, eyes closed', ratio: 4 / 5, tone: 'teal' },
  'program-private': { alt: 'A man in an arm balance on a mat in a sunlit room', ratio: 4 / 5, tone: 'sand' },
  'gallery-1': { alt: 'A woman holding a lunge with arms raised on a grassy hill above the water', ratio: 3 / 4, tone: 'sand' },
  'gallery-2': { alt: 'Historic photograph of an ornate palace pavilion at Govardhan', ratio: 16 / 10, tone: 'sand' },
  'gallery-3': { alt: 'A woman in a standing balance in a field of tall grass', ratio: 1, tone: 'sand' },
  'gallery-4': { alt: 'A woman arching into a backbend in warm sunlight', ratio: 3 / 4, tone: 'teal' },
  'gallery-5': { alt: 'A teal yoga mat rolled out on a white floor', ratio: 1, tone: 'sand' },
  'gallery-6': { alt: 'A woman seated on the sand with her hands joined behind her back, facing the sea', ratio: 16 / 10, tone: 'sand' },
  'gallery-7': { alt: 'A woman in dancer’s pose on a beach', ratio: 3 / 4, tone: 'sand' },
  'gallery-8': { alt: 'A woman seen from behind with her hands joined in reverse prayer', ratio: 1, tone: 'teal' },
  'service-back-pain': { alt: 'A woman resting in child’s pose on a pink yoga mat, stretching her back', ratio: 4 / 3, tone: 'sand' },
  'service-diabetes': { alt: 'Older adults reaching towards their toes in a seated group stretch', ratio: 4 / 3, tone: 'sand' },
  'service-home-trainer': { alt: 'A woman holding a deep lunge on her mat in a bright living room', ratio: 4 / 3, tone: 'teal' },
  'service-weight-loss': { alt: 'A group of women exercising together with light weights', ratio: 4 / 3, tone: 'sand' },
  'service-kids': { alt: 'A toddler standing beside his mother as she meditates on her mat at home', ratio: 4 / 3, tone: 'sand' },
  'service-stress': { alt: 'A woman meditating with her eyes closed in soft morning light', ratio: 4 / 3, tone: 'teal' },
  'final-cta': { alt: 'A practitioner seated in stillness at dusk', ratio: 3 / 4, tone: 'deep' },
};

type Generated = Record<string, Pick<ImageSlot, 'src' | 'maxWidth' | 'owned' | 'credit'>>;

/** Photos processed by tools/optimize-images.mjs fill their slots; alt text and crop ratio stay defined here. */
for (const [slot, g] of Object.entries(generated as Generated)) {
  if (images[slot]) images[slot] = { ...images[slot], src: g.src, maxWidth: g.maxWidth, owned: g.owned, credit: g.credit };
}

export function getImage(slot: string): ImageSlot {
  return images[slot] ?? { alt: '', ratio: 4 / 5, tone: 'sand' };
}
