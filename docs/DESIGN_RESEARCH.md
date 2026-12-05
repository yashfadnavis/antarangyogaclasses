# Antarang Yoga Classes: Design Research

**Date:** 2026-12-06
**Method:** Each site was opened live: once in Chrome (Claude in Chrome), then again with a scripted Playwright capture (`tools/capture-references.mjs`) at 1440×900 desktop and 390×844 mobile (iPhone UA, @2x).
**Evidence:** `docs/research/screenshots/*` (hero + full page, desktop + mobile) and `docs/research/text/*` (page text).
**Capture log:** `docs/research/capture-log.txt`

Principles were extracted, not designs. No logo, artwork, copy or layout from any reference is reused.

---

## 0. Accessibility of references

| # | Reference | Status |
|---|---|---|
| 1 | InnSaei Studio (innsaei.studio/en) | **Inaccessible.** `net::ERR_NAME_NOT_RESOLVED` from both Chrome and Playwright, and a web search found no new domain. Not observed. The only notes come from the owner's brief ("elliptical image compositions, scroll-triggered image and text movement, elegant whitespace"); they are treated as unverified direction. |
| 2 | Yoga Off East | Captured (desktop and mobile) |
| 3 | Boheme Yoga LA | Captured |
| 4 | ONE Yoga & Pilates Vienna | Captured. The `/en` path returns a 404 page; the root was used. |
| 5 | Yogamaya NYC | Captured. The homepage is a single viewport; a promo modal covers it on load. |
| 6 | The Yoga Barn (Bali) | Captured |
| 7–10 | Colorlib, Website Unpacked, Wild Berry, Webflow gallery | Captured (galleries / articles) |

---

## 1. Yoga Off East — *photography reference*
`02-yogaoffeast-*`

- **Identity:** A thin lowercase sans wordmark, a light serif display face, and a muted navy + clay + ivory palette. Calm and slightly literary.
- **Hero:** A full-bleed photo of a real class in the real studio (brick, big windows). There is no headline over the image; the copy starts below it ("Your Space to Reset"). The photo carries the brand.
- **Typography:** Light serif for headings and pull-intros (large, ~32px, mixed weights inside a single sentence for emphasis). Small sans for body. Spaced uppercase for button labels.
- **Photography:** Authentic, daylight, wide shots of real people mid-practice, plus interiors (mat shelves, reception). It sells the *place*.
- **Composition:** A two-column intro (story on the left, awards and facts on the right), then full-width colour bands: terracotta for the gift card, clay for "New to Yoga Off East?" with the intro offer, navy for three cards, then a split "Meet the Yogis".
- **Animation:** Essentially none (Squarespace). It relies on its photography.
- **Navigation:** Five lowercase links plus a solid navy "Book a class" button. A dismissible announcement bar sits at the top.
- **Adapt for Antarang:** A dedicated, coloured "New here?" band for the trial offer. Mixed-weight serif intro sentences. Real photos of the space once the owner supplies them.
- **Don't copy:** The run of identical full-width bands (it gets monotonous). The tiny low-contrast footer text.

## 2. Yogamaya NYC — *art direction / typography reference*
`05-yogamaya-*`

- **Identity:** The boldest of the set. A high-contrast display serif with flared terminals, in deep teal-black on warm sand, and a woven line-art ribbon running through the type. A circular rotating "email or text us anytime" badge.
- **Hero:** The navigation *is* the hero. CLASSES / RATES / TEACHER TRAINING / EVENTS / STUDIO / BLOG are set at ~140px, justified like a magazine cover. A marquee ticker sits between hairline rules.
- **Typography:** One display serif, used huge and nowhere small. Small tracked uppercase sans for meta (address, phone, legal).
- **Lesson:** A single owned graphic device (the line ribbon), used with confidence, creates more identity than ten decorative elements. Hairline rules with tracked caps read as "editorial".
- **Adapt for Antarang:** Our owned device is the **spiral of the "a" in the Antarang logo**, used the way Yogamaya uses its ribbon: as line art that passes behind type and draws on scroll. Hairline rules with tracked small caps for meta rows.
- **Don't copy:** A navigation-only homepage (it hurts discovery and SEO, and it would hide Studio vs Online). A modal on load that blocks the page.

## 3. The Yoga Barn — *ecosystem storytelling reference*
`06-yogabarn-*`

- **Identity:** Earthy terracotta and deep blue-teal, a heritage ornament band, a water-drop logo.
- **Hero:** A full-bleed photo of a circle of students in an open-air shala, with one outline CTA ("Class schedule"). It says *place* and *community* instantly.
- **Composition:** Offerings shown as an ecosystem. Alternating split rows: a large photo plus a dark panel listing sub-offerings (Classes → Daily / Private / Ecstatic Dance), and image cards with one rounded corner (a soft "leaf" corner). Upcoming events are a clean date-led list.
- **Interaction:** A persistent floating WhatsApp button and a back-to-top control. The header turns solid terracotta on scroll.
- **Adapt for Antarang:** The *split row* (photo plus a list of sub-offerings) suits the Studio / Online pairing and the programs list. The asymmetric rounded corner hints at our arch mask. A floating WhatsApp button is essential for an Indian audience.
- **Don't copy:** The literal ornament band (too decorative and too "theme"). Busy colour use. Too many navigation items (nine).

## 4. Boheme Yoga LA — *welcome / intro-offer reference*
`03-boheme-*`

- **Identity:** Black-and-white photography, a serif wordmark, dusty blue and teal blocks.
- **Hero:** A monochrome photo strip split by a dark band reading "A WELLNESS COMMUNITY". The intro offer ("1 Week Unlimited") sits directly beneath it.
- **Strengths:** A candid "NEW TO YOGA?" block with practical first-class prep (arrive 10 minutes early, hydrate, what to wear). Warm and human.
- **Weaknesses:** Flat coloured rectangles as class "cards" with no imagery. A wall of Instagram graphics as filler. Tiny uppercase body text.
- **Adapt for Antarang:** A practical, warm "Your first class" checklist (it belongs in the FAQ and the Beginner pathway). Put the intro offer high on the page.
- **Don't copy:** Flat tile grids, Instagram-grid filler.

## 5. ONE Yoga & Pilates Vienna — *conversion clarity reference*
`04-oneyoga-*`

- **Identity:** Monochrome black and white, a geometric mandala-like logo, condensed bold display type.
- **Hero:** A photo of a class with an uppercase headline over it and two CTAs ("Zum Stundenplan" schedule, "30 Tage um 30 Euro testen" trial).
- **Strengths:** The trial offer appears in the top bar, the header button and the hero CTA, so it can't be missed. Very clear class-style organisation further down.
- **Weaknesses (observed on mobile):** The headline sits on a busy photo with poor contrast. A promo modal *and* a cookie wall stack on first load and cover the whole screen. Hostile on mobile.
- **Adapt for Antarang:** Make the primary conversion (trial / enquiry) visible in three places: header, hero and a sticky mobile bar. Pair a schedule CTA with a trial CTA.
- **Don't copy:** Text on busy photography without a scrim. Any load-time modal.

## 6. Galleries (Colorlib, Website Unpacked, Wild Berry, Webflow)
`07–10-*`

- **Patterns that recur among the stronger entries:** arched or oval image masks (e.g. "Nour Studio", "Flowga" on Webflow), mixed italic and roman serif headlines ("Discover your *inner balance*"), an intro-offer CTA in the header, timetable components, and real-teacher portraits.
- **Patterns that mark a template:** a centred meditating silhouette on a beach, lotus logos, purple/pink gradients, three identical rounded cards with icons, stock "woman in white on rock" imagery.
- **Takeaway:** Arches and ovals are becoming common in the genre. To stay distinct, Antarang's arch must be *specifically Indian* (the jharokha / mughal-arch silhouette with its pointed crown, not a plain rounded rectangle) and used together with the spiral, not on its own.

---

## 7. Synthesis: principles for Antarang

1. **One owned device, used with confidence:** the logo spiral, as line art, the motion path and the scroll indicator.
2. **One heritage shape, used precisely:** the jharokha arch as the image mask. Architectural, not religious.
3. **The place sells, so show it honestly:** until real photos exist, use licensed imagery of *practice* (not interiors passed off as ours) and keep an asset checklist.
4. **Conversion in three places:** header CTA, hero CTA pair (Studio / Online), sticky mobile bar plus a floating WhatsApp button.
5. **Beginners first:** a warm, practical "first class" path (from Boheme), with no gatekeeping imagery.
6. **Editorial type:** serif display with italic accents, tracked small caps for meta, hairline rules.
7. **Ecosystem, not tiles:** split rows and asymmetric compositions instead of card grids.
8. **No load-time modals, no text on busy imagery, no ornament bands.**

## 8. Design-intelligence check (ui-ux-pro-max)

The skill's automatic `--design-system` output for "yoga studio wellness premium editorial luxury Indian heritage" recommended **Liquid Glass** with a **pink/lavender** palette and Lora + Raleway. This is **rejected**: the owner's brief explicitly rules out purple wellness gradients and glassmorphism, and the logo is teal.
Kept from the skill: the Storytelling pattern with an above-the-fold CTA; the "Luxury Serif" pairing (Cormorant + a geometric sans → Cormorant Garamond + Manrope, since Manrope's round forms echo the logo); parallax on background layers only, 5–15% delta; errors announced with `role="alert"`; validate on blur; loading → success/error feedback; no fast animations.
