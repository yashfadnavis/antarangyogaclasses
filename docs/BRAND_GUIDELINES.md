# Antarang Yoga Classes: Brand Guidelines

**Version 1.0** (2026-12-06). This is the design system the website is built on. All tokens live in `client/src/styles/tokens.css`.

---

## 1. Creative direction

### Concepts evaluated

| | A. Inner Stillness | B. The Living Practice | **C. Ancient Roots, Modern Rhythm** ✓ |
|---|---|---|---|
| Idea | Vast whitespace, minimal imagery, meditative serif | Photo-led, warm, community and movement | Contemporary Indian wellness: owned heritage shapes, editorial type, cinematic motion |
| Memorability | Medium: elegant but easily confused with any spa | Depends on photos | **High: two owned devices (spiral + jharokha arch)** |
| Brand fit | Undersells online classes | Good | **Strong: Indian without clichés, matches the logo** |
| Photo dependence | Low | **Very high (no real photos yet)** | Medium: the arch frame gives interim stock imagery a brand identity |
| Mobile | Excellent | Good | Good: arches crop gracefully to tall phone frames |
| Conversion | Weak (CTAs drown in calm) | Good | Good: dual Studio/Online CTAs are built into the composition |
| Feasibility | Easy | Easy | Moderate (SVG masks, drawn spiral) |

**Chosen: C.** It is the only concept that turns elements Antarang already owns (the spiral "a" of the logo, a teal identity) into a system. It also stays strong while the owner's real photography is still pending. From A it borrows restraint in spacing; from B, human imagery in the hero. Nothing else is mixed in.

### Brand idea: *"The turn inward"*
The spiral in the logo's "a" winds from the outside towards a centre. The whole experience follows that path: motion resolves *inwards* (masks open from the centre, the spiral draws towards its core), layouts lead the eye from wide context to one intimate detail, and the copy speaks about returning to yourself. The site does **not** state a meaning for the word "Antarang" (owner decision); a definition slot exists in config for when one is confirmed.

### Personality
Grounded · Warm · Precise · Unhurried · Welcoming. *Premium without being exclusive.*

---

## 2. Logo

- Source: `Antrang logo pdf.pdf`, converted to `client/src/assets/brand/antarang-logo.svg` (vector, teal `#1D6C78`).
- Variants: **teal on light**, **ivory on dark/photo** (recoloured via `currentColor`). The "YOGA CLASSES" lockup line is kept in the footer and on large uses. The header uses the wordmark only, at a minimum height of 28px.
- Clear space: the height of the spiral "a" on every side. Do not stretch, outline, add shadows, or place on busy photography without a scrim.
- **The spiral mark** (the "a" alone) is the brand symbol: favicon, loader, scroll indicator, dividers.

---

## 3. Colour

| Token | Hex | Role |
|---|---|---|
| `--ivory` | `#F6F2EA` | Primary canvas (≈70% of surface) |
| `--sand` | `#E8DFD0` | Secondary surfaces, studio mood |
| `--teal` | `#1D6C78` | **Brand primary**: logo, primary buttons, links, key headings |
| `--teal-ink` | `#174F55` | Hover/pressed teal; teal text on sand |
| `--deep` | `#0F3A3F` | Dark sections, online mood, footer |
| `--ink` | `#22261F` | Body text |
| `--muted` | `#5E625A` | Secondary text |
| `--terracotta` | `#B4694B` | Rare warm accent: large italic words, spiral strokes, hairline accents |
| `--terracotta-ink` | `#9A5136` | Terracotta for small text on ivory |
| `--terracotta-glow` | `#E3A584` | Terracotta on `--deep` |
| `--sage` | `#A5AC92` | Hairlines, botanical line art (**decorative only**) |
| `--mist` | `#C9D6CF` | Secondary text on `--deep` |

**Hierarchy:** Ivory > Sand > Teal > Deep > Terracotta (accent, <5% of any view). Sage is never used for text.

**Verified contrast (WCAG 2.2):** ink/ivory 13.8 · muted/ivory 5.6 · muted/sand 4.7 · teal/ivory 5.5 · teal/sand 4.7 · ivory/teal 5.5 · ivory/deep 11.1 · mist/deep 8.3 · terracotta-glow/deep 5.9 · terracotta-ink/ivory 5.2 · teal-ink/sand 7.0.
**Fails (do not use for text):** terracotta/ivory 3.7 (large display text only, ≥24px), sage/ivory 2.1, terracotta/deep 3.0, terracotta-glow/teal 2.9, terracotta-ink/sand 4.4.

**Mood split:**
- *Studio* surfaces: sand + ivory + terracotta accents + grain.
- *Online* surfaces: deep + teal + mist, with ellipse "screen" frames.

---

## 4. Typography

- **Display / headings:** *Cormorant Garamond* (300, 400, 500, plus italic 300/400). The italic carries emotional words ("*inward*", "*your pace*").
- **Text / interface:** *Manrope* (400, 500, 600, 700). Its round geometry echoes the logo's circular letterforms.
- Both are self-hosted via `@fontsource` (no Google Fonts request), use `font-display: swap`, and the Latin subset only.

| Style | Font | Size (fluid) | Line-height | Tracking |
|---|---|---|---|---|
| Display | Cormorant 300 | `clamp(3.25rem, 1.6rem + 6.6vw, 8.75rem)` | 0.92 | -0.025em |
| H1 | Cormorant 300 | `clamp(2.75rem, 1.7rem + 4.2vw, 5.75rem)` | 1.0 | -0.02em |
| H2 | Cormorant 400 | `clamp(2.125rem, 1.5rem + 2.6vw, 3.875rem)` | 1.05 | -0.015em |
| H3 | Cormorant 500 | `clamp(1.5rem, 1.25rem + 1vw, 2.125rem)` | 1.15 | -0.01em |
| Lead | Manrope 400 | `clamp(1.125rem, 1rem + 0.45vw, 1.375rem)` | 1.6 | 0 |
| Body | Manrope 400 | `1.0625rem` (17px) | 1.7 | 0 |
| Small | Manrope 400 | `0.9375rem` | 1.6 | 0 |
| Label (facts: level, length, format) | Manrope 600, sentence case | `0.8125rem` | 1.4 | 0.02em |
| Nav | Manrope 500 | `0.9375rem` | 1 | 0.01em |
| Button | Manrope 600, sentence case | `0.9375rem` | 1.1 | 0.01em |
| Caption | Cormorant italic 400 | `1.0625rem` | 1.4 | 0 |

Rules:
- Measure is 60–72ch for body text.
- `text-wrap: balance` on headings, `pretty` on paragraphs.
- Body text is never below 15px.
- Tabular numerals for timetables and prices.
- **Revised during the build (design review):** no all-caps tracked eyebrows above headings, no italic or coloured single-word accents in headlines, and no arrows appended to link text. These are generic template tells. The spiral line art is the single accent. Labels appear only where they carry information (level, length, format).
- Italic Cormorant is kept for captions, quotes and the instructor philosophy.

---

## 5. Shape language

1. **Jharokha arch** (`--mask-arch`): a pointed-crown arch (a softened ogee/Mughal arch) for primary portrait images. Defined once as an SVG `clipPath` (`objectBoundingBox`), so it scales to any ratio.
2. **Ellipse** (`--mask-ellipse`): online / screen moments and the instructor portrait.
3. **Leaf corner:** one fully rounded corner on secondary images (`border-radius: 0 0 0 var(--leaf)` where `--leaf: min(40%, 14rem)`). Which corner is used depends on which side of the layout the image sits.
4. **Hairlines:** 1px `color-mix(in oklab, var(--ink) 16%, transparent)` dividing lists, timetables and principles (used instead of cards).
5. **Spiral line art:** a stroked SVG derived from the logo "a" (`stroke: var(--terracotta)` at 1–1.25px). Used at most once per section.
6. **Grain:** a 3–4% SVG-noise overlay on sand sections only (studio mood).

No drop shadows except a single soft elevation for the floating WhatsApp button and the mobile action bar. Buttons are pill-free: 2px radius, tall (52px), sentence-case label; the fill rises from the bottom on hover. Filter and choice chips are the only fully rounded controls.

---

## 6. Components (visual rules)

- **Buttons:**
  - *Primary* is teal fill with ivory text.
  - *Secondary* is a 1px ink outline that fills on hover.
  - *Text link* is an underline that draws in from the left.
  - Every button is at least 48px tall, with a visible 2px focus ring (`--teal` plus a 3px offset).
- **Header:** Transparent over the hero with ivory type, then an ivory solid background with a hairline after 80px of scroll. It hides on scroll-down and reveals on scroll-up. CTA: "Book a Class".
- **Mobile action bar** (<768px): sticky bottom, two buttons ("Book a class" · WhatsApp, or Call when WhatsApp isn't configured). It appears after the hero.
- **Program rows:** split rows of image and text, alternating sides. No card grids.
- **Timetable:** a day-tab list on mobile and a 7-column grid on desktop, with tabular numerals.
- **Status tags:** "Studio" (sand chip), "Online" (deep chip), "Pending" (dashed outline). The development-only demo tag reads "SAMPLE" in terracotta caps.

---

## 7. Motion language

*Slow, organic, inward.* GSAP + ScrollTrigger, scoped with `gsap.context()` / `useGSAP`, all reverted on unmount.

| Token | Value |
|---|---|
| `ease.reveal` | `expo.out` |
| `ease.soft` | `power3.out` |
| `ease.inout` | `power2.inOut` |
| `dur.micro` | 0.25s (hover, focus) |
| `dur.text` | 0.9s, stagger 0.06 per line |
| `dur.reveal` | 1.2–1.4s (image masks) |
| Parallax | ±8–12% `yPercent`, scrub 0.6, images only |

Signature moments:
1. **Hero intro (≤1.8s total, no loader; CSS-driven from first paint so it never delays LCP):**
   - The arch opens upward from a partly drawn state (`clip-path` inset 35% → 0).
   - Image scale goes 1.12 → 1.
   - Headline lines rise inside line masks (from 55%, so text is never fully hidden).
   - Internal page headers use the same CSS entrance; everything below the fold is revealed by GSAP ScrollTrigger, once.
   - The spiral strokes draw in.
   - CTAs fade in last.
2. **Spiral scroll indicator:** a small spiral that draws as the page scrolls, also used as the progress mark.
3. **Section reveals:** headings rise in line masks, and images unclip from the bottom. Each happens once (`once: true`).
4. **Studio ↔ Online:** on hover/focus the active half widens slightly (desktop only).

Restrictions:
- No pinning longer than one viewport.
- No scroll hijacking, no horizontal scroll sections, no bounce or elastic eases, no infinite movement except the marquee (which pauses on hover and stops under reduced motion).
- `prefers-reduced-motion: reduce` turns off every transform animation; content shows immediately.
- Content is visible without JavaScript: animations start from `gsap.from` set *after* mount, and the initial CSS never hides content unless the `.js-motion` class is present on `<html>`.

---

## 8. Photography direction

- **Look for:** Indian practitioners of different ages and body types; natural window light; warm, slightly desaturated grade; real breath and stillness; hands, feet, mats, cotton, wood, stone, plants; quiet architecture (arches, courtyards, jaali shadows); laptop or phone practice at home for online.
- **Avoid:** Buddha statues, lotus clichés, sunset beach silhouettes, extreme contortion poses, gym aesthetics, heavy filters, anything that looks staged, AI imagery.
- **Grade:** a CSS `filter` is *not* used. Images are pre-graded consistently at export (slight warmth, lifted blacks).
- **Honesty:** Interim licensed stock is captioned neutrally and never presented as "our studio". `docs/ASSET_REQUIREMENTS.md` lists the real shots needed.

---

## 9. Voice

Warm, plain, confident. Short sentences. Invite, don't preach. No medical or therapeutic promises (say "many students find…", "designed to support…", never "cures" or "heals"). The word "inward" is the throughline. Example: *"Find your way inward."* / *"Your practice. Your pace. In the studio or from home."*
