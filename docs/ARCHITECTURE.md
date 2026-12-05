# Architecture

## Overview

```
Browser ──► Express (server/)  ── /api/* ──► MongoDB (enquiries)
              │                     └─► optional SMTP alert
              └── static: client/dist (prerendered HTML per route, hashed assets)
```

One Node process serves both the prerendered website and the enquiry API on the same origin. That means no CORS in production and the CSP can stay `'self'`. The client can also be hosted separately (`ANTARANG_SERVER_URL` + `CLIENT_ORIGIN`).

## Repository

| Path | Responsibility |
|---|---|
| `client/` | React 19 + Vite + TypeScript SPA. Custom CSS (tokens + CSS Modules), GSAP + ScrollTrigger, React Router |
| `client/src/content/` | **All business content.** `business.ts` (facts: confirmed or pending), `collections.ts` (programs, timetable, prices, instructors, testimonials, FAQ, gallery), `demo.ts` (dev-only samples), `images.ts` (+ generated manifest) |
| `client/src/lib/` | `whatsapp.ts` (link builder), `contact.ts` (channels from env/content), `validation.ts` (mirrors the server), `api.ts` (enquiry client with typed outcomes), `seo.ts` (meta + JSON-LD from confirmed facts only), `routes.ts` |
| `client/src/components/` | `brand/` (logo, spiral, arch clip paths), `motion/` (GSAP setup, scroll reveals, line masks), `navigation/`, `hero/`, `sections/` (home), `programs/`, `schedule/`, `forms/`, `media/`, `common/` |
| `client/src/pages/` | One file per route; all but Home are lazy-loaded |
| `server/src/` | `config/` (zod-validated env, DB connect with retry), `validators/` (zod schema, sanitising, phone normalisation, spam traps), `models/Enquiry.ts`, `services/` (duplicate guard, IP hashing, SMTP), `controllers/`, `middleware/` (rate limit, DB-down 503, errors), `routes/`, `app.ts` (helmet/CSP, compression, static) |
| `tools/` | `prerender.mjs`, `optimize-images.mjs`, `find-images.mjs`, `screenshot-sweep.mjs`, `shot.mjs`, `lighthouse.mjs`, `check-csp.mjs`, `make-og-image.mjs`, `capture-references.mjs` |
| `tests/` | Playwright e2e: journeys, failure handling, axe accessibility, layout at 9 widths, navigation |

## Content integrity

- Every business fact is a `Fact<T>`: `{ status: 'confirmed', value }` or `{ status: 'pending' }`. Components render only confirmed values. Pending sections show a `PendingNotice` ("being finalised — ask us") or are hidden: testimonials, instructor credentials, map, structured data.
- `ANTARANG_DEMO_CONTENT=true` (development only, in `client/.env.development`) fills empty collections with samples flagged `sample: true`, each shown with a **Sample** tag. `vite build` refuses demo mode unless `ANTARANG_ALLOW_DEMO_BUILD=true`. Testimonials are never sampled.
- WhatsApp UI renders only when a valid international number is configured.
- Unit tests guard all of this (`client/src/content/content.test.ts`).

## Enquiry flow

1. The form prefills from the URL (`/contact?format=online&online=live-1to1&program=Hatha&intent=trial`), so every CTA carries its context.
2. Client validation runs on blur and on submit. An error summary (`role="alert"`) links to each field.
3. `POST /api/enquiries` adds two spam traps (a honeypot field and a 2.5s minimum fill time), zod validation, control-character stripping and length caps, and normalises phone numbers to E.164.
4. The server applies a rate limit (5 per IP per 10 minutes by default), returns 503 immediately if MongoDB is down, and suppresses duplicates (same phone and format within 10 minutes).
5. The enquiry is stored with `status: 'new'`, a `source` page and a salted IP hash. An optional SMTP alert is sent and never fails the request.
6. The UI says "request received, we'll confirm". It **never** claims a confirmed booking. On failure it keeps the data and offers WhatsApp/phone/email fallbacks.

Future integrations (calendar, payments, video links, WhatsApp automation) attach at `services/enquiries.ts` and the `status` field. Nothing is faked today.

## Rendering, SEO, performance

- `npm run build` runs `vite build`, then `tools/prerender.mjs`, which crawls every internal link from `/`, renders each route with reduced motion, rewrites asset URLs to same-origin, and writes `<route>.html`, `404.html`, `robots.txt` and (with `ANTARANG_SITE_URL`) `sitemap.xml` of indexable pages.
- The client **hydrates** the prerendered HTML (`hydrateRoot`), so the first paint is final content.
- Above-the-fold entrances (hero and page headers) are CSS animations, so LCP never waits for JavaScript. Below the fold, GSAP reveals content once via ScrollTrigger.
- Motion safety: the `.js-motion` class is set only when motion is allowed. If the app has not signalled `app-ready` within 4s, motion is switched off and all content shows. Reveals use opacity (not `visibility`), so links stay keyboard-focusable.
- Images: AVIF/WebP/JPEG at 480/800/1200/1800 widths, reserved aspect ratios (no CLS), lazy-loaded except the preloaded hero.
- Fonts: Cormorant Garamond + Manrope, Latin subset, self-hosted, `font-display: swap`.

## Security

- helmet with a strict CSP: `script-src 'self'` plus the SHA-256 of the one inline script (computed at boot from the built HTML), no `'unsafe-inline'` scripts, `frame-src` limited to Google Maps, `connect-src 'self'`.
- HSTS, nosniff, frame-ancestors self, `strict-origin-when-cross-origin` referrer policy, no `x-powered-by`.
- 10kb JSON body limit; generic 5xx messages (no stack traces); unknown fields ignored, so clients cannot set `status`.
- Raw IP addresses are never stored, only a salted hash. Secrets live only in `server/.env`. Only `ANTARANG_*` variables reach the browser.
