# Antarang Yoga Classes: Website

A premium, conversion-focused website for a hybrid yoga brand (studio + online), with a working enquiry backend.

- **Client:** React 19, Vite, TypeScript, custom CSS (no UI frameworks), GSAP + ScrollTrigger, React Router
- **Server:** Node, Express 5, MongoDB/Mongoose, zod, helmet
- **Quality:** Vitest (unit), Playwright (e2e, accessibility, layout), Lighthouse, prerendered HTML for SEO

> **No business information is invented.** Contact details, address, programs, timetable, prices and instructor credentials are *pending* until the owner supplies them. See **[docs/CONTENT_REQUIREMENTS.md](docs/CONTENT_REQUIREMENTS.md)**.

## Quick start (development)

Requirements: Node 20+ (tested on 24), MongoDB 6+ running locally (or an Atlas URI).

```bash
npm install
cp .env.example server/.env     # then edit: MONGODB_URI, IP_HASH_SALT (keep NODE_ENV=development locally)
npm run dev                     # API on :4000, website on http://localhost:5173
```

In development, `client/.env.development` turns on **sample content** (marked "Sample") so layouts can be reviewed. Production builds never include it.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | API (tsx watch) and Vite dev server together |
| `npm run build` | Type-check and build the client, prerender every route, build the server |
| `npm start` | Run the production server (`server/dist`), serving `CLIENT_DIST` + `/api` |
| `npm test` | Server (28) and client (20) unit tests |
| `npm run e2e` | Playwright suite (63 tests) against the dev servers; needs MongoDB |
| `npm run sweep` | Screenshots of every route at 9 widths into `docs/qa/` |
| `node tools/lighthouse.mjs http://localhost:4100` | Lighthouse mobile + desktop against a running production server |
| `node tools/check-csp.mjs` | Confirms there are no CSP violations or console errors in production |

## Updating content

Everything editable lives in `client/src/content/`:

- `business.ts`: phone, WhatsApp, email, address, map, hours, socials, online platform, trial offer, policies. Change `status: 'pending'` to `status: 'confirmed', value: …`.
- `collections.ts`: programs, timetable, prices, instructors, testimonials (written permission only), FAQ, gallery.
- `images.ts`: alt text per image slot. Photos are produced by `tools/optimize-images.mjs` (see `docs/ASSET_REQUIREMENTS.md`).

Rebuild after editing (`npm run build`). The site updates itself: filters, footer links, structured data, sitemap and WhatsApp buttons all follow the content.

## Deployment

Any Node host (Render, Railway, a VPS with Nginx, etc.):

1. Create a MongoDB database (e.g. Atlas) and a user with `readWrite` on it only. Allow the host's IP.
2. Set the server variables from `.env.example` (`NODE_ENV=production`, `MONGODB_URI`, `IP_HASH_SALT`, `CLIENT_DIST=<absolute path>/client/dist`, `TRUST_PROXY=1`, optional SMTP).
3. Set the client variables at build time (`ANTARANG_SITE_URL`, `ANTARANG_WHATSAPP_NUMBER`, …) in `client/.env.production` or the host's build environment.
4. Build: `npm ci && npm run build` (Playwright's Chromium is needed for prerendering: `npx playwright install chromium`).
5. Start: `npm start`. Health check: `GET /api/health` returns `{"ok":true,"db":"up"}`.
6. Put HTTPS in front (the host's TLS, or Nginx + Let's Encrypt). Submit `https://<domain>/sitemap.xml` in Google Search Console.

**Before going live:** work through `docs/CONTENT_REQUIREMENTS.md`, replace interim photos, review the draft Privacy/Terms, and set a real `IP_HASH_SALT`.

**Reading enquiries:** they are stored in the `enquiries` collection (MongoDB Atlas UI or Compass). Set the SMTP variables to get an email for each new one. An admin dashboard was intentionally not built; the `status` field (`new`/`contacted`/`enrolled`/`closed`) is ready for one.

## Documentation

- [docs/DESIGN_RESEARCH.md](docs/DESIGN_RESEARCH.md): reference-site study (screenshots in `docs/research/`)
- [docs/BRAND_GUIDELINES.md](docs/BRAND_GUIDELINES.md): concept, palette, type, shapes, motion, voice
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): how it fits together
- [docs/CONTENT_REQUIREMENTS.md](docs/CONTENT_REQUIREMENTS.md): what the owner must supply
- [docs/ASSET_REQUIREMENTS.md](docs/ASSET_REQUIREMENTS.md): shot list and image credits
- [docs/TEST_REPORT.md](docs/TEST_REPORT.md): what was tested, and the results
