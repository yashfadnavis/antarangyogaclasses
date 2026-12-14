# Antarang Yoga Classes: Website

A premium, conversion-focused website for a hybrid yoga brand (studio + online), with an admin panel for the studio to publish journal articles and program (service) pages, and to manage enquiries.

- **Website:** React 19, Vite, TypeScript, custom CSS, GSAP. Every public page is **server-rendered** to full HTML so Google and AI assistants can read it.
- **Backend:** Vercel Functions in `/api`. No separate server to run.
- **Services:** Turso (database), Resend (enquiry emails), Vercel Blob (image uploads).
- **Quality:** Vitest (38 API + 20 client tests), Playwright (76 end-to-end tests on the production build), Lighthouse.

> **No business information is invented.** Contact details, address, timetable, prices and instructor credentials stay *pending* until the owner supplies them. See [docs/CONTENT_REQUIREMENTS.md](docs/CONTENT_REQUIREMENTS.md). Programs and articles are created by the studio in the admin panel.

## What the studio can do in the admin panel (`/admin`)

- **Pages:** create new pages at `/<address>` (for example `/yoga-for-pregnancy`) from blocks: text, photo, photo + text, photo gallery, questions & answers, and call-to-action bands (book, call, WhatsApp or link). Blocks can be reordered. Each page has its own search title/description, an optional top photo, and can be linked from the main menu or the footer. Published pages are added to the sitemap and `llms.txt`. Addresses used by built-in pages are refused.
- **Journal:** write, preview and publish articles (Markdown toolbar, images, topics, search-result preview). Published articles appear at `/blog/<address>`, on the home page, in the sitemap, RSS feed and `llms.txt` within about a minute.
- **Programs:** create service pages at `/programs/<address>` (levels, studio/online, length, photo, content). They appear on the home page, Programs page, footer, enquiry form and sitemap.
- **Enquiries:** every contact-form submission (also emailed via Resend), with status (new → contacted → enrolled → closed), private notes, call/WhatsApp links and CSV export.

Visitors never log in; only the studio administrator has an account.

## Deploy to Vercel

1. **Import** the GitHub repository in Vercel. Settings come from `vercel.json` (framework: Other, build `npm run build`, output `client/dist`).
2. **Database:** create a Turso database (`turso db create antarang`), then set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`. Tables are created automatically on first request.
3. **Images:** Vercel → Storage → create a **Blob** store and connect it to the project (sets `BLOB_READ_WRITE_TOKEN`).
4. **Email:** create a Resend API key, verify your domain, then set `RESEND_API_KEY`, `ENQUIRY_FROM_EMAIL` and `ENQUIRY_NOTIFY_EMAIL`.
5. **Admin login:** run `npm run admin:hash -- "your password"` locally and paste the output into `ADMIN_PASSWORD_HASH` and `SESSION_SECRET`. Set `ADMIN_EMAIL`.
6. **Site:** set `ANTARANG_SITE_URL` (e.g. `https://www.yourdomain.com`), a random `IP_HASH_SALT`, and optionally `ANTARANG_WHATSAPP_NUMBER`, `ANTARANG_PHONE`, `ANTARANG_EMAIL`, `INDEXNOW_KEY`.
7. **Deploy**, add your domain, then submit `https://<domain>/sitemap.xml` in Google Search Console and Bing Webmaster Tools (once; new pages are picked up automatically afterwards).

Health check: `GET /api/health` returns `{"ok":true,"db":"up"}`.

## Local development

Requirements: Node 20+ (tested on 24).

```bash
npm install
cp .env.example .env                       # local file database works out of the box
npm run admin:hash -- "local-test-password"  # paste results into .env with ADMIN_EMAIL
npm run db:seed                            # sample programs + one sample article (local database only)
npm run dev                                # http://localhost:5173  (site + /admin + /api)
```

`npm run dev` renders pages in the browser for fast editing. To test exactly what Vercel serves (server-rendered HTML, rewrites, functions):

```bash
npm run build && npm start                 # http://localhost:4100
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server with the `/api` functions running inside it |
| `npm run build` | Client build + server-render bundle (`client/dist`, `client/dist-server`) |
| `npm start` | Production-like local server (`tools/serve-local.ts`), the same routing as `vercel.json` |
| `npm test` | API tests (Vitest, real libSQL) + client unit tests |
| `npm run e2e` | Builds, then runs Playwright against the production-like server with a throwaway seeded database |
| `npm run typecheck` | Type-checks `/api`, tools, tests and the client |
| `npm run db:seed` | Local sample content (refuses to run against a remote database) |
| `npm run admin:hash -- "pw"` | Admin password hash + session secret |
| `npm run sweep` | Screenshots of every route at 9 widths (`docs/qa/`) |

## Editing other content

Business facts that don't change often (contact details, address, hours, timetable, prices, instructors, FAQ) live in `client/src/content/` (`business.ts`, `collections.ts`). Mark a fact `status: 'confirmed'` with its `value`, then redeploy. Anything left `pending` shows an honest "being finalised" state instead of invented information.

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): how it fits together (rendering, functions, data, security)
- [docs/CONTENT_REQUIREMENTS.md](docs/CONTENT_REQUIREMENTS.md): what the owner must supply
- [docs/ASSET_REQUIREMENTS.md](docs/ASSET_REQUIREMENTS.md): photography shot list and image credits
- [docs/BRAND_GUIDELINES.md](docs/BRAND_GUIDELINES.md), [docs/DESIGN_RESEARCH.md](docs/DESIGN_RESEARCH.md)
- [docs/TEST_REPORT.md](docs/TEST_REPORT.md): what was tested, and the results
