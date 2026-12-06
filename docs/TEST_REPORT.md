# Test Report

> **Superseded for the current architecture.** The site now runs on Vercel Functions + Turso/libSQL (no Express/MongoDB). Current results (2026-12-06, branch `feat/cms`): API tests 38/38, client tests 20/20, e2e 76/76 (incl. axe and admin publishing), `npm audit` 0 vulnerabilities, Lighthouse mobile A11y/BP/SEO 100, Performance 75–82 mobile / 99 desktop. Full inspection and verdict: [FRONTEND_POLICE.md](FRONTEND_POLICE.md). The sections below are the historical record of the pre-CMS build.

**Date:** 2026-12-06 · **Branch:** `feat/website` · **Environment:** Windows 11, Node 24.19, MongoDB 6.0 (local), Chromium (Playwright 1.65.2), Lighthouse 13.
Every result below was produced by a command that was actually run. Nothing is estimated or assumed.

## 1. Summary

| Area | Result |
|---|---|
| Server unit/integration tests (Vitest + supertest + real mongod) | **28 / 28 passed** |
| Client unit tests (Vitest) | **20 / 20 passed** |
| End-to-end (Playwright, real API + MongoDB) | **63 / 63 passed** |
| Accessibility (axe-core, WCAG 2.0/2.1/2.2 A+AA, 14 routes, mobile) | **0 serious/critical violations** |
| Responsive layout (13 routes × 9 widths, 360→1920) | **0 horizontal overflow** (e2e + 117-capture sweep) |
| Lighthouse Accessibility / Best Practices / SEO (8 routes × mobile + desktop) | **100 / 100 / 100 on every run** |
| Lighthouse Performance, desktop | **99–100** |
| Lighthouse Performance, mobile (standard simulated throttling) | **87–96** (target 90: 5 of 8 pages meet it) |
| Lighthouse Performance, mobile (applied DevTools throttling) | 46–69 (see §5) |
| `npm audit` (prod + dev) | **0 vulnerabilities** |
| CSP violations / console errors on production pages | **None** (`tools/check-csp.mjs`) |

## 2. Functional tests

### Server (`server/test/`)
- **Validation:** Indian/international phone normalisation; required fields; email; online format required for online enquiries; enum checks; honeypot and time-trap flagged as spam; control-character stripping; length caps; unknown fields ignored.
- **API:** 201 and persisted; 400 field errors; spam accepted silently but not stored; duplicate within 10 minutes returns 200 `duplicate`; clients cannot set `status`; XSS payload stored as inert text and the response is JSON; 413 on oversized body; 400 on malformed JSON without stack traces; **503 when the database is down** (and health reports `db: down`); **429 rate limit**; JSON 404 for unknown API routes; security headers present; no `x-powered-by`.
- **CSP:** inline-script hashing covers executable scripts only (not JSON-LD).

### Client (`client/src/**/*.test.ts`)
- WhatsApp link builder: invalid/missing numbers produce no link; studio, online, program and trial context in the message.
- Content integrity: no sample data unless demo mode; samples are flagged; **testimonials never sampled**; program lookup respects mode; business facts stay pending.
- Validation mirrors the server rules.
- Image registry: every photo slot has AVIF/WebP/JPEG at every `srcset` width; meaningful alt text; **instructor portrait is never stock**.

### End-to-end (`tests/e2e/`)
| Journey | Covered |
|---|---|
| Studio student | Home → Studio → studio program → detail → "Request a studio class" → form prefilled (format + program) → submit → success → **record verified in MongoDB** |
| Online student | Home → Online → three formats shown → "Ask about live one-to-one" → form prefilled (online + 1:1) → success |
| Beginner | Home pathways → "Starting out" → Programs filtered to beginner, every row checked |
| Experienced | Programs → Experienced filter → Schedule → Online-only toggle |
| General contact | Header "Book a class" from an inner page → trial intent → success |

Failure scenarios: empty submit (summary focused, 4 errors, links focus fields); invalid phone/email on blur; online without format; **server 503** (data kept, message shown); **network failure** (retry possible); **429**; **duplicate submission** (real backend); script payload never executed; unknown program → 404 page.

Navigation: mobile menu opens, focus moves in, Escape closes and returns focus, links navigate and close it; desktop active state; skip link; **every internal link resolves to a real page**; no console errors on any route.

## 3. Defects found by testing and fixed

| Found by | Defect | Fix |
|---|---|---|
| e2e (beginner) | Content waiting to be revealed used `visibility:hidden`, so **keyboard users could not tab to links below the fold** | Opacity-based reveals, plus an `app-ready` safety net |
| e2e (menu) | Mobile menu focus failed because items were `visibility:hidden` mid-animation | Animate opacity only |
| e2e (contact) | Rate limit tripped by the suite | Correct behaviour; limit made configurable (`ENQUIRY_RATE_LIMIT_MAX`) |
| e2e (layout) | 2px horizontal overflow at 360px from pre-reveal image scale | `overflow: clip` on image reveals |
| Lighthouse | **Prerendered pages referenced the prerender server's origin for route CSS/JS; the CSP blocked them in production** | URLs rewritten to same-origin; build fails if any local origin remains |
| Production check | `/studio` 301-redirected to `/studio/` | Flat `studio.html` output, no directory redirects |
| Visual review | Image reveal overrode arch/ellipse shapes mid-animation | Reveal the inner frame when the outer element has a shape |
| Visual review | Hero headline focus ring on load (React StrictMode double effect) | Previous-location tracking; no ring on script-focused headings |
| Visual review | "Wednesday" broken across lines in the mobile timetable; footer merged with the final CTA; hero headline wrapped to 3 lines at 1920px | Layout fixes (rounds 1–3) |
| Image pipeline | Image below 480px wide produced files the `srcset` never requested | Minimum 480w output, guarded by a unit test |

## 4. Visual QA

Three review rounds with screenshots (archived in `docs/qa/round-1..3/`):
1. **Round 1, composition:** mobile slices of every home section, plus desktop Studio, Online, Contact, Program and Schedule pages.
2. **Round 2, refinement with photography:** crops, alt-text accuracy, spacing, focus states.
3. **Round 3, art direction:** all 13 routes × 9 widths (117 full-page captures), plus closer review at 768, 1280 and 1920.

Remaining visual limitation: interim CC0 photos are 960px sources, so they look slightly soft on large high-density screens. They are also not of Antarang. See `ASSET_REQUIREMENTS.md`.

## 5. Performance (Lighthouse, production build, local server)

Standard (simulated throttling, which is what PageSpeed Insights uses):

| Route | Mobile P | LCP | CLS | TBT | Desktop P | LCP |
|---|---|---|---|---|---|---|
| / | 87 | 2.9 s | 0 | 360 ms | 99 | 0.7 s |
| /our-story | 88 | 3.6 s | 0 | 170 ms | 100 | 0.8 s |
| /programs | 90 | 3.6 s | 0 | 60 ms | 100 | 0.8 s |
| /studio | 96 | 2.6 s | 0 | 120 ms | 100 | 0.8 s |
| /online | 94 | 2.7 s | 0 | 160 ms | 99 | 0.9 s |
| /schedule | 90 | 3.6 s | 0 | 80 ms | 99 | 0.8 s |
| /contact | 89 | 3.7 s | 0 | 90 ms | 100 | 0.8 s |
| /faq | 90 | 3.4 s | 0.075 | 80 ms | 100 | 0.8 s |

Applied throttling (real 4× CPU slowdown and network shaping on this machine; stricter): `/` 46 (LCP 5.3 s, TBT 1.83 s), `/programs` 69, `/contact` 69.

A real trace under DevTools throttling (Moto G4 profile) measured **LCP = FCP = 1.65 s** on `/programs`: a single LCP entry and no repaint. The simulated 3.6s is Lighthouse's graph-based estimate, which treats the route's JS chunks as dependencies.

**Honest status:** desktop meets every target. Mobile LCP is above 2.5s in lab simulation on most inner pages, and the home page's main-thread time is the largest remaining cost: GSAP plus hydrating a long page. Field data (CrUX) can only be gathered after launch.

**Recommended next steps:**
1. Lazy-load GSAP/ScrollTrigger after first paint (about 48 KB gzipped off the critical path).
2. Defer ScrollTrigger setup to idle time.
3. Split the homepage below the fold so less of it hydrates up front.
4. Preload the two primary font files.

## 6. Security review

- Strict CSP (`script-src 'self'` + one SHA-256 hash; no `'unsafe-inline'` scripts), HSTS, nosniff, frame-ancestors self, referrer policy. Verified in the browser: no violations.
- Input validation on server and client; sanitising; 10kb body limit; rate limiting; honeypot and time-trap; duplicate guard; generic error messages.
- XSS: user text is stored and rendered only as text (React escaping). Tested with an `onerror` payload.
- CSRF: the API takes JSON only, same-origin, with no cookies or sessions, so there is no ambient credential to abuse. CORS is closed unless `CLIENT_ORIGIN` is set.
- Data minimisation: no raw IPs (salted SHA-256), optional email, consent recorded.
- Secrets: only in `server/.env` (git-ignored). Browser bundles contain only `ANTARANG_*` variables. No source maps shipped.
- Dependencies: `npm audit` reports 0 vulnerabilities.
- **Residual risk:** `style-src` still allows `'unsafe-inline'` (React inline styles). No admin authentication exists because no admin UI exists; enquiries are read directly in MongoDB.

## 7. Not tested / outside the lab

- Real devices (iOS Safari, Android Chrome) and assistive technology (NVDA/VoiceOver). These were tested only through Chromium emulation and axe.
- Firefox and WebKit engines (Playwright projects are Chromium only).
- SMTP alerts (no SMTP credentials configured). The code path is guarded and non-fatal.
- Production hosting, TLS and real domain; field Core Web Vitals.
