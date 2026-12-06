# FRONTEND POLICE — FINAL VERDICT

**Date:** 2026-12-06 · **Branch:** `feat/cms` · **Build:** production (`npm run build`), served by `tools/serve-local.ts` (Vercel-equivalent routing, gzip) with a seeded local libSQL database.
Every number below comes from a command that was run in this audit. Nothing is estimated.

## Scope

- 16 public routes (all pages, a program page, the journal and an article, the legal pages, the 404).
- 6 admin screens (login, overview, enquiries, journal, article editor, programs, program editor).
- 14 widths: 320, 360, 375, 390, 414, 430, 768, 820, 1024, 1280, 1366, 1440, 1600, 1920.

Phone widths were rendered at 2× device pixel ratio.

**Automated inspection:** `tools/police-audit.mjs` runs on every route at every width and checks:
- horizontal overflow and controls positioned off-screen;
- tap targets under 24px, text under 12px and empty links;
- undersized images and console errors.

**Manual inspection:** full-page screenshots at 320/360/390, 768 and 1440/1920, reviewed by eye. Screenshots are in `docs/qa/police/pass-*/`; they are gitignored and not published.

**Supporting checks:**
- `tools/focus-audit.mjs`: keyboard focus visibility.
- `tools/cls-audit.mjs`: layout shift with sources, under 4× CPU throttling.
- Lighthouse 12, axe-core (inside e2e), Playwright e2e, Vitest, `tsc`, `npm audit`.

## Scores

| Category | Initial (Pass 1) | Final (Pass 4) |
|---|---|---|
| Horizontal overflow (route × width) | 6 | **0** |
| Controls off-screen | 37 | **0** |
| Tap targets < 24px | 95 | **0** |
| Text < 12px / empty links / console errors | 0 / 0 / 0 | **0 / 0 / 0** |
| Undersized images | 181 flagged (most were false positives, see repair 1) | 16: 3 source photos only exist at 480px |
| Keyboard stops without a visible focus ring (`/contact`) | 1 | **0** |
| Layout shift, mobile (`/contact`, `/blog`) | 0.339 / 0.345 | **0 / 0** |
| Lighthouse Accessibility (4 routes, mobile) | 100 | **100** |
| Lighthouse Best Practices | 100 | **100** |
| Lighthouse SEO | 100 | **100**; 69 only on seeded *sample* programs, which are `noindex` on purpose |
| Lighthouse Performance, mobile (simulated slow 4G) | 46–59 | **75–82** (home 75; contact 81; blog 82; program 80) |
| Lighthouse Performance, desktop (`/contact`) | — | **99** |
| Unit / API / e2e tests | 20 / 38 / 76 | **20 / 38 / 76 passing** |
| `npm audit` | 0 | **0 vulnerabilities** |

The initial mobile performance numbers were measured partly without compression. Part of the gain comes from serving gzip locally, as Vercel does; the CLS fix is the real code change.

## Repairs

### P0 / P1

1. **The audit gave false "blurry" results.** For `srcset` images, `naturalWidth` is density-corrected, so every hero looked undersized. The check now compares the chosen file's real pixel width with the pixels it is displayed at.
2. **Layout shift of 0.34 on every inner page (P1).**
   - **Cause:** pages are lazy chunks, so their CSS arrived after the server HTML painted. The header spiral first drew at full width, then collapsed and pushed the page down.
   - **Fix:** the client build now writes a manifest. `tools/finalize-build.mjs` maps each route to its page CSS and JS in `route-assets.json`, and `api/render.ts` links that CSS and modulepreloads that JS in `<head>`.
   - **Tidy-up:** the public `.vite/manifest.json` is deleted after the build.
3. **Admin on phones:**
   - The panel overflowed the screen, and sign-out was hidden.
   - "Programs" sat off-screen at 390px. The nav is now 4 equal tabs, with icons dropped below 480px.
4. **Tap targets:** breadcrumbs, admin links, the "back" link and the toolbar buttons were below 24px. All now meet WCAG 2.5.8.

### P2

5. **The date field had no keyboard focus ring.** Its internal date segments take focus, not the input itself. Fixed with `:focus-within` and `:focus` on text inputs (public form and admin).
6. **Required fields weren't marked in the admin editors.** Added a visible `*` (hidden from screen readers), "(required)" for screen readers, `aria-required`, and a key line ("Fields marked * are required to publish").
7. **Gallery wide tiles used the wrong `sizes`,** so the browser downloaded the small file for a full-width tile. Wide tiles now say `100vw` on mobile and `50vw` on desktop.
8. **Tablet (600–899px) "Two ways to practise":** each half was a stretched single column with a large empty right side. Each is now a two-column composition.

### P3

9. Breadcrumb separator alignment.
10. The mobile header spiral is smaller and fainter, so it no longer runs through the H1.
11. The final call-to-action line art is quieter below 1024px, so it doesn't cross the buttons.
12. Rich text started with a stray top margin.
13. Article tags are capitalised.
14. The final call-to-action had an indent on mobile.
15. The admin empty states are styled, and the editor placeholder has readable contrast.

### Tooling

- Local server: gzip, matching Vercel.
- New audit tools: `police-audit.mjs`, `focus-audit.mjs`, `cls-audit.mjs`.

## Remaining violations

| Severity | Item | Why it remains |
|---|---|---|
| P2 | Mobile Lighthouse performance is 75–82, below the 90 target. LCP is 3.6–4.2s under simulated slow 4G. | The cost is React + GSAP (~150 KB gzipped) competing with CSS on a throttled link. Desktop scores 99. Real Vercel adds brotli, HTTP/2 and a CDN. The next step would be loading GSAP only after first paint; that is a larger refactor and was not rushed into this pass. |
| P3 | `studio`, `online` and `program-foundations` photos are slightly soft on 2× phones (375–430px). | The interim CC0 source files are only 480px wide. They are replaced when the studio's own photos arrive (`docs/ASSET_REQUIREMENTS.md`). |
| P3 | Breakpoints vary (640/720/768/900/1024/1100). | Each was tuned to its component; unifying them is a refactor with no visible defect today. |
| Info | Seeded sample programs and the sample article are `noindex` and labelled "Sample". | Deliberate. They disappear when the client publishes real content in the admin. |

## Verification evidence

- `node tools/police-audit.mjs pass-4`: 22 screens × widths; 0 overflow, 0 off-screen, 0 small targets, 0 tiny text, 0 console errors; 4 image findings (the P3 above).
- `node tools/focus-audit.mjs`: 40 tab stops, 0 without a visible indicator.
- `node tools/cls-audit.mjs <route>`: `/contact` 0.0001; `/blog`, `/gallery` and `/our-story`: no shifts.
- Lighthouse 12 mobile:
  - `/`: 75 / 100 / 100 / 100;
  - `/contact`: 81 / 100 / 100 / 100;
  - `/blog`: 82 / 100 / 100 / 100;
  - `/programs/foundations`: 80 / 100 / 100 / 69 (`noindex` sample).
- Lighthouse desktop: `/contact` 99.
- `npm test`: 38/38 API and 20/20 client. `npx playwright test`: 76/76, including the axe scans and the admin publish → sitemap/RSS/llms.txt journey. `tsc` is clean for the API and the client.
- `npm audit`: 0 vulnerabilities.

## Verdict

**CONDITIONAL APPROVAL**

No P0 or P1 remains. Layout, accessibility, keyboard access, SEO and the admin flows pass at all 14 widths. Two conditions apply:
- Mobile performance is below the 90 target (P2). Measure on the deployed Vercel URL, and defer GSAP if it is still under 90.
- Three interim photos must be replaced with the studio's own images.
