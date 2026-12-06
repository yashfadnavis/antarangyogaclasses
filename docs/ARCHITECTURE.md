# Architecture

## Overview

```
                    ┌──────────── Vercel ─────────────────────────────────────────┐
Browser / Google /  │  CDN (static: /assets, /images)                             │
AI crawlers  ──────►│  Rewrites (vercel.json)                                     │
                    │    /sitemap.xml, /robots.txt, /llms.txt, /blog/rss.xml       │──► api/discovery.ts ─┐
                    │    every other page ───────────────────────────────────────►│──► api/render.ts  ───┤──► Turso (libSQL)
                    │  /api/enquiries ─────────────────────────────────────────────│──► Resend (email)    │
                    │  /api/admin/* (session cookie) ─────────────────────────────►│──► Vercel Blob (images)
                    └─────────────────────────────────────────────────────────────┘
```

There is no long-running server. Each `/api/*.ts` file is a Vercel Function using the Web `Request → Response` signature.

## Repository

| Path | Responsibility |
|---|---|
| `api/render.ts` | Server-renders every public page with React (`client/dist-server/entry-server.js`), injects head tags, JSON-LD and the page data, and sets CSP and caching. Admin URLs get a client-only, noindex shell. |
| `api/discovery.ts` | `sitemap.xml`, `robots.txt`, `llms.txt`, RSS and the IndexNow key, generated from the database |
| `api/enquiries.ts`, `api/content.ts`, `api/health.ts` | Public endpoints |
| `api/admin/*` | `session` (login/logout), `posts`, `programs`, `enquiries`, `upload`. Every request needs the admin session; changes must come from the same origin. |
| `api/_lib/` | `db` (Turso client + migrations), `env`, `http` (errors, JSON, rate limiting, origin checks), `auth` (bcrypt + JWT cookie), `content` (posts and programs), `markdown` (Markdown to an HTML allow-list), `enquiries`, `mail` (Resend), `seo`, `indexnow`, `enquiry-schema` |
| `client/src/entry-server.tsx` | Server renderer (React `prerender` + React Router static handler) |
| `client/src/main.tsx` | Browser entry: hydrates server HTML; the admin is rendered client-only |
| `client/src/app/routes.tsx` | One route table shared by browser and server |
| `client/src/content/` | Code-managed business facts (confirmed or pending) + `store.tsx` (database content: programs and posts) |
| `client/src/admin/` | The admin panel (lazy-loaded, never server-rendered) |
| `tools/` | `serve-local.ts` (Vercel-like local server), `seed-dev.ts`, `admin-hash.ts`, `finalize-build.mjs`, image tools, screenshot sweep, Lighthouse |
| `tests/api/` | Vitest against a real local libSQL database |
| `tests/e2e/` | Playwright against the production build via `serve-local` |

## Rendering and discovery

1. A request for `/blog/my-article` is rewritten to `/api/render?path=/blog/my-article`.
2. The function loads published programs, recent posts and the requested post from Turso, then renders the React app on the server. `prerender` waits for lazy page code, and progressive chunking is turned off, so the HTML is complete and needs no inline script.
3. `<head>` gets the title, description, canonical URL, Open Graph tags and JSON-LD: Organization, BlogPosting, Service, BreadcrumbList or FAQPage. The page data is embedded as `<script type="application/json">`, which is data and needs no CSP allowance.
4. The browser hydrates the same HTML; later navigation fetches `/api/content`.
5. Responses are cached at the edge (`s-maxage=60, stale-while-revalidate`), so a newly published page is live within about a minute, with no rebuild.
6. Publishing also updates the sitemap, RSS and `llms.txt` (generated on request, cached for 5 minutes) and pings IndexNow when `INDEXNOW_KEY` is set. Google picks up changes through the sitemap.

Unknown URLs, unpublished posts and drafts return a real **404**. Drafts are never in the sitemap, the feeds or the public API.

## Data model (Turso)

- `posts`: slug (unique), title, excerpt, body Markdown + sanitised HTML, cover, tags, SEO fields, status (`draft`/`published`), `published_at`
- `programs`: slug (unique), name, summary, body, levels, formats, online formats, length, benefits, who it suits, image, SEO fields, status, sort order, `is_sample` (local seed only)
- `enquiries`: contact fields, studio/online preferences, intent, message, source page, status (`new`/`contacted`/`enrolled`/`closed`), private notes, salted IP hash
- `rate_hits`: sliding-window counters for enquiry and login rate limits (serverless instances share no memory)

The schema is created idempotently on the first query after each cold start.

## Security

- **Admin auth:** a single admin set in env. Password stored as a bcrypt hash and compared in constant time, with a dummy hash compared when the email is wrong. The session is an HS256 JWT in an `HttpOnly; Secure; SameSite=Strict` cookie that lasts 7 days. Login is limited to 8 attempts per IP per 15 minutes. All changes require a same-origin `Origin` header.
- **Content:** article Markdown is converted to an HTML allow-list (no scripts, iframes, event handlers or `javascript:` links; images must be https). Slugs are validated and reserved words blocked.
- **Uploads:** admin only, at most 4 MB, file type checked by its actual bytes (JPEG, PNG, WebP or AVIF), random file names, served from Blob's CDN.
- **Enquiries:** zod validation and sanitising, a honeypot and minimum fill time, rate limiting, a duplicate guard, and no raw IP storage. CSV export defends against formula injection.
- **Headers:** CSP on every HTML response (`script-src 'self'` plus the hash of the one inline motion script, no `unsafe-inline` scripts), HSTS, nosniff, frame protection, referrer policy and permissions policy.
- **Secrets:** server-side environment variables only. Browser bundles contain only `ANTARANG_*` values.

## Motion and performance

- Above-the-fold entrances are CSS animations that run from first paint. Below-the-fold reveals use GSAP ScrollTrigger, once. Reduced motion is respected. If the app hasn't started within 4 s, motion turns off and all content is shown.
- Static images: AVIF, WebP and JPEG at fixed widths. Uploaded images are resized and converted by Vercel Image Optimization (`/_vercel/image`, configured in `vercel.json`).
- Hashed assets are cached for a year; the home hero image is preloaded on the home page only.
