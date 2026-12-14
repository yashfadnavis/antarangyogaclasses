# Content Requirements: What the Owner Must Supply

The website publishes **no invented business information**. Everything below is currently **pending**. Until it is supplied, the live site shows honest "being finalised — ask us" states instead.

Where each item goes:
- **Business facts:** `client/src/content/business.ts` (set `status: 'confirmed'` and a `value`).
- **Programs (service pages) and journal articles:** created by the studio in the **admin panel** at `/admin`. No code changes are needed.
- **Timetable, prices, instructors, testimonials:** `client/src/content/collections.ts`.
- **Contact numbers:** these can also be set as environment variables (see `.env.example`).

## 1. Essential before launch

| # | Item | Where it appears | Notes |
|---|---|---|---|
| 1 | **WhatsApp number** (international format) | Floating button, mobile bar, every CTA, form fallbacks | WhatsApp buttons stay hidden until it is set |
| 2 | **Phone number** | Contact, footer, mobile bar fallback | |
| 3 | **Email address** | Contact, footer, privacy policy | |
| 4 | **Studio address** (line 1/2, city, state, PIN) | Studio, Contact, footer, LocalBusiness schema | Turns on local SEO structured data |
| 5 | **Google Maps link + embed URL** | Studio, Contact | Maps → Share → Embed a map → copy the `src` |
| 6 | **Directions / landmarks / parking** | Studio, Contact | |
| 7 | **Programs** (for each: name, short summary, full description, levels, duration, studio/online, which online formats, teaching approach, what students can expect, who it suits, photo) | Home, Programs, program pages, filters, form, footer, sitemap | **Added by the studio in the admin panel** (`/admin` → Programs) |
| 8 | **Weekly timetable** (day, start time, duration, program, studio/online, teacher) | Home, Schedule, Studio, Online, program pages | All times are shown as IST; confirm this |
| 9 | **Prices and packages** (trial, single class, monthly, 1:1, online) incl. validity and terms | Schedule & Pricing | Currency INR |
| 10 | **Trial class offer** (title, details, terms) | Home, Schedule, FAQ | |
| 11 | **Cancellation / rescheduling policy** | Schedule, FAQ, Terms | |
| 12 | **Instructor profile(s)**: name, role, introduction in their own words, teaching philosophy, **verified** qualifications and certifications, years teaching, portrait photo | Home, Our Story, Instructors (+ Person schema) | Never published until confirmed |
| 13 | **Online platform** (Zoom / Google Meet / other) and how joining links are sent | Online, FAQ | |
| 13b | **Accounts for Vercel, Turso, Resend** and an admin email + password | Hosting, database, enquiry emails, admin login | See README → Deploy to Vercel |
| 14 | **Live domain** (e.g. https://www.antarangyoga.in) | Canonical URLs, sitemap, Open Graph | Set `ANTARANG_SITE_URL` |

## 2. Strongly recommended

| Item | Notes |
|---|---|
| Opening hours | Shown on Contact and in LocalBusiness schema |
| Instagram / Facebook / YouTube / Google Business Profile URLs | Footer and `sameAs` schema. Do not add a profile that does not exist yet |
| Studio facilities (mats provided? changing room? water?) | Studio page and the FAQ answer "What should I bring?" |
| Testimonials **with written permission** (quote, name or initials, optional context) | Section stays hidden until at least one exists. No ratings are ever shown |
| Short business description (1–2 sentences) | Footer/SEO |
| Service area for online classes (India-wide? international?) | Online page copy and SEO |

## 3. Owner decisions pending

| Decision | Current state |
|---|---|
| Meaning of the name "Antarang" | Deliberately not stated (owner decision 2026-12-06). A slot exists in `business.nameMeaning`; when confirmed, it appears on Our Story |
| Teaching-approach copy | **Draft brand copy, needs owner approval.** Home "Introduction" and "Less effort, more attention" principles; Our Story "Why we teach the way we do" and "What you can expect"; Studio "Your first visit" steps. Written as a description of approach, with no medical claims. Edit in the respective components if anything does not match how classes are actually taught |
| Privacy policy & terms | Draft text describing how the site works; review before launch (e.g. against India's DPDP Act 2023) |

## 4. Photography

See `docs/ASSET_REQUIREMENTS.md`. Since 2026-12-14 every photo and video on the site is the owner's own (classes, home sessions, online sessions in Bhopal), imported from `Gallery/` with `node tools/import-real-photos.mjs` (selection in `tools/real-photos.json`). A real portrait of the teacher is still pending.
