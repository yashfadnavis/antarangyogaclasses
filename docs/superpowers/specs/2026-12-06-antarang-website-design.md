# Antarang Yoga Classes Website: Design Spec

**Status:** Approved by owner 2026-12-06 (direction C, teal-led, pending-slot content, all three online formats, copyright-free imagery).
**Companion docs:** `docs/DESIGN_RESEARCH.md`, `docs/BRAND_GUIDELINES.md`

## 1. Goal
A premium, conversion-focused website for a hybrid (studio + online) yoga brand. It turns visitors into WhatsApp enquiries, trial requests, registrations and calls, without publishing a single unconfirmed business fact.

## 2. Confirmed facts vs pending
- **Confirmed:**
  - Brand name "Antarang Yoga Classes"
  - Logo (teal spiral wordmark)
  - Physical studio + online
  - Online formats: live group (Zoom/Meet), live one-to-one, recorded/on-demand
  - Audience: all levels
- **Pending (everything else):**
  - Contact details, address and map, WhatsApp number, socials
  - Programs, schedule, prices, trial offer, policies
  - Instructor identity and credentials, testimonials, photos
  - Which video platform is used, the meaning of the name

## 3. Content-integrity mechanism
- `client/src/content/` holds typed content. Every business fact is a `Fact<T>` = `{ status: 'confirmed' | 'pending', value?: T }`, or the collection item has `status`.
- `client/src/content/demo.ts` holds clearly labelled **sample** data, used only when `import.meta.env.ANTARANG_DEMO_CONTENT === 'true'` (the default in `.env.development`). The production build defaults it to false. The `npm run build` script fails if `ANTARANG_DEMO_CONTENT=true` and `ANTARANG_ALLOW_DEMO_BUILD` is not set.
- The selectors `getPrograms()`, `getSchedule()` and so on return confirmed items, plus demo items (tagged `sample: true`) only in demo mode. Components render a "SAMPLE" tag on sample items.
- Empty-state components (`<PendingNotice>`) replace sections without confirmed data: "Our timetable is being finalised. Ask us and we'll share current timings." The CTA goes to the enquiry form (WhatsApp too if configured).
- Hidden entirely when unconfirmed: testimonials, instructor credentials, ratings, the map, structured-data fields.
- Contact config comes from `client/src/content/business.ts` plus env overrides (`ANTARANG_WHATSAPP_NUMBER`, `ANTARANG_PHONE`, `ANTARANG_EMAIL`). WhatsApp UI renders only when a valid E.164 number is present.

## 4. Information architecture

```
/                       Home
/our-story              Our Story (philosophy, approach, instructor intro)
/programs               Yoga Programs (filters: format, level; only from data)
/programs/:slug         Program detail
/studio                 Studio Experience
/online                 Online Yoga (live group · live 1:1 · on-demand)
/schedule               Schedule & Pricing
/instructors            Instructors
/gallery                Gallery (lightbox)
/contact                Contact & Book (form, WhatsApp, phone, email, location)
/faq                    FAQ
/privacy, /terms        Legal (template copy marked for owner review)
*                       404
```
**Primary nav:** Our Story · Programs · Studio · Online · Schedule & Pricing · Contact, plus the **Book a Class** CTA. Instructors, Gallery and FAQ are linked from the footer and from in-page links.

### Homepage sections (in order)
1. **Header.** Transparent, turns solid on scroll.
2. **Hero.**
   - Asymmetric: a large arch-masked image on the right (60%), the headline "Find your way *inward*." on the left, a supporting line, CTA pair "Explore Studio Classes" / "Explore Online Classes", a tertiary "Book a trial" text link, and the spiral scroll indicator.
   - The spiral line art crosses behind the headline.
3. **Introduction.** Editorial two-column layout with mixed-weight serif intro, a small ellipse image and a meta row.
4. **Two ways to practise.** Studio (sand, arch, warm) and Online (deep teal, ellipse "screen", three format chips). Composed asymmetrically, not as cards.
5. **Programs.** Split rows from data, or PendingNotice.
6. **Yoga for every stage.** Four pathways (Beginner / Returning / Intermediate / Experienced) as a horizontal editorial index with numerals. Each links to the programs page filtered by level.
7. **Approach / philosophy.** Large quote-style statement plus 5 principles (breath, mindful movement, balance, strength and flexibility, consistency), worded as an approach with no promises.
8. **Instructor.** Ellipse portrait plus intro. Pending state: "Meet your teacher, coming soon" with no fabricated credentials.
9. **Studio atmosphere.** An asymmetric image mosaic of 3–5 images with mixed masks.
10. **Student experiences.** Rendered only if confirmed testimonials exist.
11. **Schedule & pricing preview.** Next classes or PendingNotice, plus trial offer if confirmed.
12. **Final CTA.** Deep teal, large spiral: "Your journey *inward* begins here." Visit the Studio · Join Online · WhatsApp.
13. **Footer.**

## 5. Conversion architecture
- **Global:**
  - Header CTA.
  - Mobile sticky action bar (Book · WhatsApp/Call).
  - Floating WhatsApp button on desktop (only if a number is configured).
- **Enquiry form** (`/contact`, with prefill via query `?format=studio|online&program=slug&intent=trial|enquiry`):
  - Fields: name*, phone* (Indian or international), email (optional), format* (Studio / Online), online format (Live group / 1:1 / On-demand, shown when Online), program (from data, plus "Not sure — help me choose"), preferred time (Morning/Afternoon/Evening/Weekend/Flexible), preferred start date (optional), message.
  - Consent checkbox for being contacted.
- **WhatsApp builder:** `buildWhatsAppLink({format, program, intent})` produces `https://wa.me/<digits>?text=<encoded>` with contextual copy. The program selector on program detail and studio/online pages feeds it.
- **Copy honesty:** everything is "Request", "Enquire" or "Book a trial request". The success state reads: "Thank you, {name}. We've received your request and will contact you on {phone} to confirm." Nothing claims a confirmed booking.

## 6. Architecture

```
client/  React 18 + Vite + TS · React Router · GSAP/ScrollTrigger (@gsap/react) · lucide-react
  src/app (App, routes, layout) · components/{common,navigation,hero,sections,programs,forms,media,motion}
  pages/ · content/ · hooks/ · lib/ (whatsapp, api, seo, validation) · styles/ (tokens, base, typography, utilities)
server/  Node + Express + TS · Mongoose · zod · helmet · express-rate-limit · cors · (nodemailer optional)
  src/{config,controllers,middleware,models,routes,services,validators,app.ts,server.ts}
tests/   Playwright e2e + visual (at the repo root, driving both servers)
tools/   reference capture, prerender script, image optimisation
docs/    research, brand, architecture, content & asset requirements, test report
```
- **Dev:** Vite proxies `/api` to Express on :4000.
- **Prod:** Express serves `client/dist` (prerendered HTML per route) plus the API on one origin, so no CORS is needed. CORS is still restricted to `CLIENT_ORIGIN` for split deployments.

### API
- `GET /api/health` returns `{ ok, db: 'up'|'down' }`.
- `POST /api/enquiries`:
  - Validated with a zod schema shared in spirit with the client.
  - Honeypot field `website` must be empty.
  - `elapsedMs` ≥ 2500 (time-trap).
  - Strings are trimmed, stripped of control chars and length-capped. Phone is normalised to E.164-ish.
  - Duplicate guard: the same phone and format within 10 min returns 200 `{ duplicate: true }` without inserting.
  - Returns 201 `{ id }`.
  - Errors: 400 `{ errors: {field: msg} }`, 429 rate limit (5/10min/IP), 503 if the DB is down, 500 generic. Stack traces are never exposed.
- **Body limit** 10kb. **Helmet** with a CSP fit for the SPA (self plus `wa.me` links, and Google Maps embed frame-src only when configured).
- **Model `Enquiry`:** name, phone, email, format, onlineFormat, program, preferredTime, startDate, message, consent, status ('new'|'contacted'|'enrolled'|'closed'), source (page path), utm (optional), createdAt, plus a hashed IP (salted SHA-256) for abuse analysis rather than the raw IP. Indexes: `{createdAt:-1}`, `{status:1,createdAt:-1}`, `{phone:1,format:1,createdAt:-1}`.
- **Notifications:** if `SMTP_*` and `NOTIFY_EMAIL` are set, send an email alert; failures are logged and never fail the request.

## 7. Error handling (client)
- Form states: idle → submitting (button busy, fields disabled) → success (focus moves to the success heading) | error.
- Error copies:
  - Field errors are inline, with `aria-describedby` and `role=alert` on the summary.
  - Network/503: "We couldn't send your request just now," followed by contact fallbacks (WhatsApp/phone/email when configured, otherwise "please try again in a few minutes"). The form data is preserved.
- A double-submit guard plus the server-side duplicate guard.
- Missing images: `<Picture>` reserves its aspect ratio and shows a sand placeholder with the spiral if it fails to load.
- A route-level error boundary with a branded fallback.

## 8. SEO
- A `useSeo()` hook sets title, description, canonical and OG/Twitter tags per route.
- `tools/prerender.mjs`: after `vite build`, it serves dist, uses Playwright to render each route, and writes `dist/<route>/index.html` so crawlers get real HTML.
- `sitemap.xml` and `robots.txt` are generated from the route list plus `SITE_URL`.
- JSON-LD:
  - `Organization` (name, logo).
  - `SportsActivityLocation`/`LocalBusiness` **only** when the address is confirmed.
  - `Person` only for confirmed instructors.
  - `BreadcrumbList` on detail pages.
  - No reviews or ratings, ever.

## 9. Performance budget
- Initial JS ≤ 120kb gz.
- GSAP is loaded once and shared; ScrollTrigger is registered once.
- Routes after Home are lazy-loaded.
- Images: AVIF + WebP + JPEG fallback at widths 480/800/1200/1800 (generated by `tools/optimize-images.mjs` with sharp). The hero is preloaded with `fetchpriority=high`; everything else is `loading=lazy`.
- Fonts: 2 families, latin subset, the critical weights preloaded.

## 10. Testing
- **Unit (vitest):** the WhatsApp link builder, content selectors (demo off ⇒ no samples), validators (client and server), and the server enquiry controller via supertest with an in-memory MongoDB (`mongodb-memory-server`).
- **E2E (Playwright):** the five journeys (studio, online, beginner, experienced, general contact); failure scenarios (empty fields, bad phone/email, 503 via route mock, network abort, duplicate); nav/mobile menu keyboard; no horizontal overflow at 9 widths; and axe-core with no serious or critical violations.
- **Visual:** a Playwright screenshot sweep of every route at 360/375/390/430/768/1024/1280/1440/1920 into `docs/qa/` for three review rounds. A `toHaveScreenshot` baseline for key pages.
- **Lighthouse:** CLI on the production build (mobile + desktop) for Home and two internal pages. Results recorded in `docs/TEST_REPORT.md`.
- **Security:** `npm audit` for both packages, header check, a rate-limit test, and an XSS payload test (stored as text, never rendered as HTML).

## 11. Out of scope (future-ready only)
Payments, live availability, calendar sync, admin dashboard, video platform integration, and automated WhatsApp flows. The content layer and the enquiry `status` field are designed so these can be added.
