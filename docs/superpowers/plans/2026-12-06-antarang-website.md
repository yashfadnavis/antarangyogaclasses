# Antarang Yoga Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the hybrid studio + online Antarang website described in `docs/superpowers/specs/2026-12-06-antarang-website-design.md`, with a working enquiry backend and no fabricated business facts.

**Architecture:** An npm-workspaces monorepo. `client/` is a Vite + React + TS SPA with CSS Modules and global design tokens, GSAP for motion, and a typed content layer where every business fact is `confirmed | pending`. `server/` is an Express + Mongoose enquiry API that also serves the prerendered client build in production. Playwright drives e2e, visual and prerender work.

**Tech stack:**
- React 18, Vite 6, TypeScript, React Router 6, GSAP 3 + @gsap/react, lucide-react, @fontsource
- Express 4, Mongoose 8, zod, helmet, express-rate-limit, nodemailer (optional)
- Vitest, supertest, mongodb-memory-server (using the local mongod binary), Playwright, @axe-core/playwright, Lighthouse, sharp

**Skills to invoke during execution:**
- frontend-design + taste/high-end-visual-design: Tasks 7–11
- gsap-react / gsap-scrolltrigger / gsap-performance: Task 7
- react-best-practices: Tasks 3, 7–12
- fixing-accessibility / accessibility: Tasks 8, 12, 15
- seo / fixing-metadata: Task 13
- playwright-best-practices / webapp-testing / playwright-cli: Task 14
- performance / core-web-vitals / web-quality-audit: Task 15
- best-practices / security-review: Task 15
- web-design-guidelines / impeccable / make-interfaces-feel-better: Task 14 (visual rounds)

---

## File map

```
package.json                      workspaces + root scripts (dev, build, test, e2e)
.env.example
server/
  package.json, tsconfig.json, vitest.config.ts
  src/config/env.ts               typed env (zod)
  src/config/db.ts                mongoose connect + state
  src/models/Enquiry.ts           schema + indexes
  src/validators/enquiry.ts       zod schema, sanitise, phone normalise
  src/services/notify.ts          optional SMTP alert
  src/services/enquiries.ts       duplicate guard + create
  src/controllers/enquiries.ts    HTTP mapping
  src/middleware/{errors,rateLimit,requireDb}.ts
  src/routes/index.ts             /api/health, /api/enquiries
  src/app.ts                      express app factory (helmet, json limit, cors, static)
  src/server.ts                   boot
  test/{validators,enquiries.api}.test.ts
client/
  index.html, vite.config.ts, tsconfig*.json, .env.development
  src/main.tsx, src/app/{App,routes,Layout}.tsx
  src/styles/{tokens,base,typography,utilities}.css
  src/content/{types,business,programs,schedule,pricing,instructors,testimonials,faq,gallery,demo,index}.ts
  src/lib/{whatsapp,api,validation,seo,env}.ts (+ *.test.ts)
  src/hooks/{useSeo,useMotionPreference,useHeaderState}.ts
  src/components/motion/{gsap.ts,Reveal.tsx,SplitLines.tsx,SpiralDraw.tsx}
  src/components/brand/{Logo,Spiral,ArchMask}.tsx
  src/components/common/{Button,Picture,PendingNotice,SampleTag,SectionHeading,Eyebrow}.tsx
  src/components/navigation/{Header,MobileMenu,Footer,MobileActionBar,WhatsAppFloat}.tsx
  src/components/hero/Hero.tsx
  src/components/sections/*.tsx  (Intro, TwoWays, ProgramsPreview, Pathways, Approach, InstructorTeaser, Atmosphere, Testimonials, SchedulePreview, FinalCta)
  src/components/programs/{ProgramRow,ProgramFilters}.tsx
  src/components/schedule/{Timetable,PriceList}.tsx
  src/components/forms/{EnquiryForm,Field}.tsx
  src/components/media/{Gallery,Lightbox}.tsx
  src/pages/*.tsx (Home, OurStory, Programs, ProgramDetail, Studio, Online, Schedule, Instructors, Gallery, Contact, Faq, Privacy, Terms, NotFound)
  public/images/** (optimised), public/favicon.svg, robots.txt (generated)
tools/ capture-references.mjs, optimize-images.mjs, prerender.mjs, screenshot-sweep.mjs, lighthouse.mjs
tests/ playwright.config.ts, e2e/*.spec.ts
docs/ ARCHITECTURE.md, CONTENT_REQUIREMENTS.md, ASSET_REQUIREMENTS.md, TEST_REPORT.md
```

---

### Task 1: Monorepo scaffold
**Files:** `package.json`, `.env.example`, `server/package.json`, `server/tsconfig.json`, `client/` (Vite react-ts template, trimmed)

- [ ] Root `package.json` with `"workspaces": ["client","server"]` and scripts `dev` (concurrently runs both), `build` (client build + prerender, then server tsc), `test` (both vitest suites), `e2e`.
- [ ] Scaffold the client with `npm create vite@latest client -- --template react-ts`. Delete the demo assets/CSS.
- [ ] Install deps (listed in the header). Confirm that no Tailwind, Next or UI kit is pulled in: `npm ls tailwindcss next @mui/material` shows empty.
- [ ] Commit `chore: scaffold monorepo`.

### Task 2: Server: validation, model, API (TDD)
**Files:** `server/src/validators/enquiry.ts`, `server/test/validators.test.ts`, `server/src/**`, `server/test/enquiries.api.test.ts`

- [ ] **Write the failing validator tests:**
```ts
import { describe, it, expect } from 'vitest';
import { parseEnquiry, normalisePhone } from '../src/validators/enquiry';
const base = { name: 'Asha', phone: '98765 43210', format: 'studio', consent: true, website: '', elapsedMs: 5000 };
describe('normalisePhone', () => {
  it('adds +91 to 10-digit Indian mobiles', () => expect(normalisePhone('98765 43210')).toBe('+919876543210'));
  it('keeps international numbers', () => expect(normalisePhone('+44 7700 900123')).toBe('+447700900123'));
  it('rejects junk', () => expect(normalisePhone('12ab')).toBeNull());
});
describe('parseEnquiry', () => {
  it('accepts a minimal valid enquiry', () => expect(parseEnquiry(base).ok).toBe(true));
  it('requires name, phone, format, consent', () => {
    const r = parseEnquiry({ website: '', elapsedMs: 5000 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(['consent', 'format', 'name', 'phone']);
  });
  it('rejects bad email', () => expect(parseEnquiry({ ...base, email: 'nope' }).ok).toBe(false));
  it('requires onlineFormat when format is online', () => expect(parseEnquiry({ ...base, format: 'online' }).ok).toBe(false));
  it('flags honeypot and time-trap as spam', () => {
    expect(parseEnquiry({ ...base, website: 'x' })).toMatchObject({ ok: false, spam: true });
    expect(parseEnquiry({ ...base, elapsedMs: 300 })).toMatchObject({ ok: false, spam: true });
  });
  it('strips control chars and caps length', () => {
    const r = parseEnquiry({ ...base, message: 'hi\u0000<script>' + 'a'.repeat(3000) });
    expect(r.ok && r.data.message!.length).toBe(1500);
    expect(r.ok && r.data.message!.includes('\u0000')).toBe(false);
  });
});
```
- [ ] Run `npm -w server test` and expect FAIL (module missing).
- [ ] Implement `enquiry.ts`: a zod schema; `clean()` strips `[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]`, trims and caps the length (name 80, message 1500, program 80); `normalisePhone()` strips separators, turns a 10-digit number starting 6–9 into `+91…`, accepts `^\+?\d{8,15}$`; `parseEnquiry()` returns `{ok:true,data}` | `{ok:false,errors,spam?}`.
- [ ] Run the tests and expect PASS.
- [ ] **Write the failing API tests** (supertest + mongodb-memory-server with `MONGOMS_SYSTEM_BINARY` set to the local mongod):
```ts
it('201 on valid enquiry and persists', async () => { const r = await request(app).post('/api/enquiries').send(base); expect(r.status).toBe(201); expect(await Enquiry.countDocuments()).toBe(1); });
it('400 with field errors', async () => { const r = await request(app).post('/api/enquiries').send({}); expect(r.status).toBe(400); expect(r.body.errors.name).toBeTruthy(); });
it('silently accepts spam without storing', async () => { const r = await request(app).post('/api/enquiries').send({ ...base, website: 'bot' }); expect(r.status).toBe(201); expect(await Enquiry.countDocuments()).toBe(0); });
it('duplicate within 10 min returns 200 duplicate', async () => { await request(app).post('/api/enquiries').send(base); const r = await request(app).post('/api/enquiries').send(base); expect(r.status).toBe(200); expect(r.body.duplicate).toBe(true); });
it('503 when db is down', async () => { await mongoose.disconnect(); const r = await request(app).post('/api/enquiries').send(base); expect(r.status).toBe(503); });
it('413 on oversized body', async () => { const r = await request(app).post('/api/enquiries').send({ ...base, message: 'a'.repeat(20000) }); expect(r.status).toBe(413); });
it('sets security headers', async () => { const r = await request(app).get('/api/health'); expect(r.headers['x-content-type-options']).toBe('nosniff'); });
it('stores script payload as inert text', async () => { await request(app).post('/api/enquiries').send({ ...base, phone: '9123456780', message: '<img src=x onerror=alert(1)>' }); const d = await Enquiry.findOne({ phone: '+919123456780' }); expect(d!.message).toBe('<img src=x onerror=alert(1)>'); });
```
- [ ] Implement the model, service, controller, middleware, routes and app factory as the spec §6 describes. Run the tests and expect PASS.
- [ ] Commit `feat(server): enquiry API with validation, spam and duplicate guards`.

### Task 3: Client foundation
**Files:** `client/src/styles/*.css`, `client/src/main.tsx`, `client/src/app/*`, `client/index.html`, `client/vite.config.ts`

- [ ] `tokens.css`: every colour, type, space, radius, motion and z-index token from BRAND_GUIDELINES §3–7.
- [ ] `base.css`: modern reset; `html{scroll-behavior:smooth}` only under no-preference; `:focus-visible` ring; `.visually-hidden`; skip link.
- [ ] Fonts via `@fontsource/cormorant-garamond` (300/400/500 + italics) and `@fontsource/manrope` (400–700) imported in `main.tsx`.
- [ ] Router with lazy pages, a `Layout` (Header, `<main id="main">`, Footer, MobileActionBar, WhatsAppFloat), scroll-to-top on navigation, and focus on `<h1>` after route change.
- [ ] Vite: `/api` proxy to :4000, `build.target es2020`.
- [ ] Commit.

### Task 4: Content layer + WhatsApp builder (TDD)
**Files:** `client/src/content/*.ts`, `client/src/lib/whatsapp.ts`, `client/src/lib/whatsapp.test.ts`, `client/src/content/content.test.ts`

- [ ] **Failing tests:**
```ts
import { buildWhatsAppLink, isValidWhatsApp } from './whatsapp';
it('null when number missing/invalid', () => { expect(buildWhatsAppLink({ number: undefined })).toBeNull(); expect(isValidWhatsApp('123')).toBe(false); });
it('studio context message', () => { const u = buildWhatsAppLink({ number: '+91 98765 43210', format: 'studio' })!; expect(u.startsWith('https://wa.me/919876543210?text=')).toBe(true); expect(decodeURIComponent(u.split('text=')[1])).toContain('physical yoga classes'); });
it('online + program + trial', () => { const t = decodeURIComponent(buildWhatsAppLink({ number: '919876543210', format: 'online', program: 'Morning Flow', intent: 'trial' })!.split('text=')[1]); expect(t).toContain('online'); expect(t).toContain('Morning Flow'); expect(t).toContain('trial'); });
```
```ts
import { selectPrograms } from './index';
it('hides samples when demo is off', () => expect(selectPrograms({ demo: false }).every(p => !p.sample)).toBe(true));
it('includes samples in demo mode', () => expect(selectPrograms({ demo: true }).some(p => p.sample)).toBe(true));
it('only confirmed real items are returned', () => expect(selectPrograms({ demo: false }).every(p => p.status === 'confirmed')).toBe(true));
```
- [ ] Implement `types.ts` (`Fact<T>`, `Program`, `ScheduleSlot`, `PricePlan`, `Instructor`, `Testimonial`, `FaqItem`, `GalleryImage`), `business.ts` (all pending except name and online formats), empty confirmed collections, `demo.ts` (sample items with `sample:true`), and the selectors in `index.ts` that read `import.meta.env.ANTARANG_DEMO_CONTENT`.
- [ ] Tests PASS. Commit.

### Task 5: Brand assets
- [ ] Convert `Antrang logo pdf.pdf` to SVG (pdftocairo/inkscape if available, otherwise PyMuPDF `get_svg_image`). Make it `currentColor`, split into `wordmark` (no tagline) and `full` variants, and extract the spiral "a" path for `Spiral.tsx` and `favicon.svg`.
- [ ] Verify by rendering it in the browser and comparing with the PDF. Commit.

### Task 6: Imagery
- [ ] Source about 20 Unsplash/Pexels photos that match BRAND_GUIDELINES §8 (Indian practitioners, daylight, details, online-at-home). Record photographer, URL and licence in `docs/ASSET_REQUIREMENTS.md`.
- [ ] `tools/optimize-images.mjs` (sharp): uniform grade, AVIF/WebP/JPG at 480/800/1200/1800 into `client/public/images/<slug>-<w>.<ext>`, plus a `manifest.json` (w/h/alt/credit).
- [ ] Commit.

### Task 7: Motion system
**Files:** `components/motion/*`, `hooks/useMotionPreference.ts`
- [ ] `gsap.ts` registers ScrollTrigger and useGSAP once and exports eases/durations.
- [ ] `<Reveal>`: children rise/fade once. `<SplitLines>`: line-masked headline reveal without the paid SplitText (split by explicit `lines` prop). `<SpiralDraw>`: stroke-dashoffset draw.
- [ ] Every component is a no-op under reduced motion or when JS is off. `html.js-motion` is set in `main.tsx` before render.
- [ ] Commit.

### Task 8: Navigation shell
- [ ] Header (transparent→solid, hide on scroll down, active `NavLink`, CTA); MobileMenu (dialog semantics, focus trap, Esc, body scroll lock, staggered links); Footer; MobileActionBar; WhatsAppFloat (render only if valid).
- [ ] Keyboard check. Commit.

### Task 9: Hero (highest priority)
- [ ] Asymmetric composition per spec §4.2: arch-masked image (preloaded, `fetchpriority=high`), spiral line art, line-masked headline, CTA pair, scroll indicator. Intro timeline ≤1.8s.
- [ ] Screenshot at 1440/390 and iterate until the hero meets the brand bar. Commit.

### Task 10: Home sections
- [ ] Build sections 3–12 from spec §4 as distinct compositions (no repeated card grid). Each reads from the content selectors and falls back to `PendingNotice`.
- [ ] Screenshot review. Commit.

### Task 11: Internal pages
- [ ] Our Story, Programs (filters derived from data), ProgramDetail (404 for unknown slug), Studio, Online (three formats explained; platform pending), Schedule (Timetable + PriceList with pending states), Instructors, Gallery (masonry + accessible Lightbox: dialog, arrows, Esc, focus return), Contact, FAQ (native `<details>`; answers only from confirmed facts plus general guidance clearly worded), Privacy and Terms (template marked "for owner review"), NotFound.
- [ ] Commit per 2–3 pages.

### Task 12: Enquiry form
**Files:** `components/forms/*`, `lib/api.ts`, `lib/validation.ts` (+test mirroring the server rules)
- [ ] Prefill from query params; validate on blur and on submit; honeypot + elapsed time; states idle/submitting/success/error with fallbacks; focus management; `aria-live`.
- [ ] Unit test the validation. Commit.

### Task 13: SEO
- [ ] `useSeo({title, description, path, image, jsonLd})`. Per-route metadata. JSON-LD built only from confirmed facts.
- [ ] `tools/prerender.mjs`: preview the dist, then Playwright renders each route into `dist/<route>/index.html`; also writes `sitemap.xml` and `robots.txt`.
- [ ] The server serves the prerendered files (with a fallback to `index.html`).
- [ ] Commit.

### Task 14: QA: e2e, visual rounds
- [ ] `tests/e2e/journeys.spec.ts` (5 journeys), `failures.spec.ts` (empty, bad phone, bad email, 503 mock, network abort, duplicate), `a11y.spec.ts` (axe on every route), `layout.spec.ts` (no horizontal overflow at 9 widths), `nav.spec.ts` (mobile menu keyboard).
- [ ] `tools/screenshot-sweep.mjs` writes every route × 9 widths to `docs/qa/round-N/`.
- [ ] Rounds 1–3: review screenshots, log issues with fixes in `docs/TEST_REPORT.md`, re-sweep.
- [ ] Commit after each round.

### Task 15: Audits
- [ ] Lighthouse (mobile + desktop) on the prod build for `/`, `/programs`, `/contact`; fix the findings; record the scores.
- [ ] `npm audit` in both workspaces; header check; rate-limit check.
- [ ] Commit.

### Task 16: Docs
- [ ] README (setup, scripts, env, deployment), ARCHITECTURE, CONTENT_REQUIREMENTS (owner checklist), ASSET_REQUIREMENTS (shot list + credits), TEST_REPORT (actual results only), `.env.example`.
- [ ] Final commit.
