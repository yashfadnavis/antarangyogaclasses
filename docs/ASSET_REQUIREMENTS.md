# Asset Requirements & Image Credits

## Current state

All photographs on the site are **interim, licensed mood imagery**: CC0 / public domain, found through the public [Openverse](https://openverse.org) API (`tools/find-images.mjs`) and processed by `tools/optimize-images.mjs`. **They do not show Antarang's studio, students or teacher**, and the site never says they do. The instructor portrait is intentionally left as a branded placeholder: a stock photo must never pose as the real teacher.

Known limitations of the interim set:
- Few photographs show Indian practitioners (the CC0 pool is thin here).
- Sources are 960–1024px previews (larger originals are not publicly linkable), so the largest variants are 800px. This is fine on most screens, but slightly soft on large high-density displays.

**Replacing them with the owner's own photography is the single biggest visual upgrade available.**

## How to replace an image

1. Put the original (ideally ≥ 2400px on the long edge, JPEG/PNG) anywhere on disk.
2. Add it to `SELECTION` in `tools/optimize-images.mjs`, or run sharp on it with the same slot name. Output goes to `client/public/images/<slot>-<width>.{avif,webp,jpg}` with `client/src/content/images.generated.json`.
3. Update the slot's `alt` text in `client/src/content/images.ts`, and set `owned: true` for the owner's photos.
4. `npm -w client test` checks that every width and format exists.

## Shot list for the owner's photographer

Natural daylight, warm and unhurried, real people practising (not posing), varied ages and bodies, no heavy filters. Shoot both landscape and tall portrait frames of each scene so they can be cropped into arches.

| Slot | Shot | Shape / ratio | Priority |
|---|---|---|---|
| `hero` | One practitioner in stillness (seated, eyes closed), clean background, room to breathe; ideally in the studio | Tall 4:5 | Essential |
| `instructor-lead` | The real teacher: relaxed portrait in natural light, looking at camera, plus one teaching shot | Tall 4:5 and ellipse | Essential |
| `studio` | The studio room during a real class, wide | 3:4 | Essential |
| `studio-detail` | Mats, bolsters, blankets, light on the floor | 4:5 | High |
| `online` | A student practising at home with a laptop or phone visible | Square | High |
| `program-*` (one per program) | A moment that shows what that class feels like | 4:5 | High |
| `approach` | Close-up of breath or seated practice, hands, profile | 3:4 | Medium |
| `atmos-1…4` | Atmosphere: light, plants, textures, a calm corner, the entrance | Mixed | Medium |
| `gallery-1…8` | Real classes and community moments (with consent of everyone shown) | Mixed | Medium |
| Social share image | 1200×630 brand image for link previews (`client/public/og-image.jpg`) | 1.91:1 | High |

Consent: get written permission from anyone recognisable before publishing their photo.

## Brand files

| File | Source |
|---|---|
| `client/src/assets/brand/antarang-logo.svg` | Converted from the owner's `Antrang logo pdf.pdf` (vector, exact) |
| `client/src/assets/brand/antarang-wordmark.svg` | Same, without the "YOGA CLASSES" line |
| `client/src/assets/brand/antarang-spiral.svg`, `client/public/favicon.svg` | The spiral "a" mark extracted from the logo |
| Fonts | Cormorant Garamond and Manrope (SIL Open Font License), self-hosted via @fontsource |

## Current image credits

All CC0 (no attribution required). Credited here as good practice.

| Slot | Source | Licence | Original |
|---|---|---|---|
| hero | Yoga Pose by Burst, via stocksnap (CC0) | CC0 | https://stocksnap.io/photo/yoga-pose-USCQIUGHQW |
| intro | People Woman by Matthew Henry, via stocksnap (CC0) | CC0 | https://stocksnap.io/photo/people-woman-AYWO7QN7K7 |
| studio | Woman Yoga by Bruce Mars, via stocksnap (CC0) | CC0 | https://stocksnap.io/photo/woman-yoga-NK0FIGBQJM |
| online | Yoga Mom by Yoga Mom, via stocksnap (CC0) | CC0 | https://stocksnap.io/photo/yoga-mom-ORC8KGJSVS |
| approach | Yoga Stretch by Christopher Campbell, via stocksnap (CC0) | CC0 | https://stocksnap.io/photo/yoga-stretch-IJ5FMCOR7O |
| atmos-1 | Incense Scent by Jay Mantri, via stocksnap (CC0) | CC0 | https://stocksnap.io/photo/incense-scent-5C9084CBEA |
| atmos-2 | People Man by Mali Maeder, via stocksnap (CC0) | CC0 | https://stocksnap.io/photo/people-man-0XS1YTHVJ4 |
| atmos-3 | Incense Scent by Milada Vigerova, via stocksnap (CC0) | CC0 | https://stocksnap.io/photo/incense-scent-SH7ZEUENNZ |
| atmos-4 | Agra Fort: Moti Masjid, view, via rawpixel (CC0) | CC0 | https://www.rawpixel.com/image/13963949/image-pattern-watercolour-public-domain |
| program-foundations | Male Fitness by Direct Media, via stocksnap (CC0) | CC0 | https://stocksnap.io/photo/male-fitness-MB4AFLSZDT |
| program-hatha | Yoga tree pose, woman wellness, via rawpixel (CC0) | CC0 | https://www.rawpixel.com/image/8809332/photo-image-plant-tree-woman |
| program-vinyasa | Woman Yoga by Burst, via stocksnap (CC0) | CC0 | https://stocksnap.io/photo/woman-yoga-ZM6UUXW2SB |
| program-pranayama | People Woman by Matthew Henry, via stocksnap (CC0) | CC0 | https://stocksnap.io/photo/people-woman-3LG8C13C8D |
| program-private | Free yoga position image, via rawpixel (CC0) | CC0 | https://www.rawpixel.com/image/5921924/photo-image-public-domain-leaf-plant |
| gallery-1 | Woman Yoga by Burst, via stocksnap (CC0) | CC0 | https://stocksnap.io/photo/woman-yoga-PY35Y2APEQ |
| gallery-2 | Goverdhun; Upper Portion Palace, Showing by thegetty, via rawpixel (CC0) | CC0 | https://www.rawpixel.com/image/14324518/image-art-public-domain-arch |
| gallery-3 | Yoga Fitness by Dominik%20Wycis%u0142o, via stocksnap (CC0) | CC0 | https://stocksnap.io/photo/yoga-fitness-4S23GF9HGW |
| gallery-4 | Woman Yoga by Burst, via stocksnap (CC0) | CC0 | https://stocksnap.io/photo/woman-yoga-MM6OVJGYRU |
| gallery-5 | Closeup of teal yoga mat, via rawpixel (CC0) | CC0 | https://www.rawpixel.com/image/11515772/closeup-teal-yoga-mat |
| gallery-6 | Yoga Pose, via rawpixel (CC0) | CC0 | https://www.rawpixel.com/image/5969981/yoga-pose |
| gallery-7 | Yoga Stretch by Burst, via stocksnap (CC0) | CC0 | https://stocksnap.io/photo/yoga-stretch-OYD9ZOOCCQ |
| gallery-8 | People Woman by Matthew Henry, via stocksnap (CC0) | CC0 | https://stocksnap.io/photo/people-woman-VGXL0IV43X |
