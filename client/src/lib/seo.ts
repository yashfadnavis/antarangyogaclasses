import { createContext, useContext, useEffect } from 'react';
import { business, factValue } from '../content/business';

export const SITE_NAME = 'Antarang Yoga Classes';
export const SITE_URL = (import.meta.env.ANTARANG_SITE_URL || factValue(business.siteUrl) || '').replace(/\/$/, '');

export type Seo = {
  title: string;
  description: string;
  path: string;
  image?: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  noindex?: boolean;
  type?: 'website' | 'article';
  publishedTime?: string | null;
  modifiedTime?: string | null;
};

/** Server-side collector: useSeo writes here during server rendering so tags land in the HTML <head>. */
export type HeadCollector = { seo?: Seo; status?: number };
export const HeadContext = createContext<HeadCollector | null>(null);

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export function fullTitle(seo: Seo) {
  return `${seo.title} | ${SITE_NAME}`;
}

function absolute(url: string, base: string) {
  return /^https?:\/\//.test(url) ? url : `${base}${url}`;
}

/** Every tag for a page, as data: used for both the server HTML and client updates. */
export function headTags(seo: Seo, base = SITE_URL) {
  const title = fullTitle(seo);
  const url = `${base}${seo.path}`;
  const image = absolute(seo.image ?? '/og-image.jpg', base);
  const metas: [string, string, string][] = [
    ['name', 'description', seo.description],
    ['name', 'robots', seo.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'],
    ['property', 'og:type', seo.type ?? 'website'],
    ['property', 'og:site_name', SITE_NAME],
    ['property', 'og:title', title],
    ['property', 'og:description', seo.description],
    ['property', 'og:locale', 'en_IN'],
    ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:title', title],
    ['name', 'twitter:description', seo.description],
  ];
  if (base) metas.push(['property', 'og:url', url], ['property', 'og:image', image], ['name', 'twitter:image', image]);
  if (seo.publishedTime) metas.push(['property', 'article:published_time', seo.publishedTime]);
  if (seo.modifiedTime) metas.push(['property', 'article:modified_time', seo.modifiedTime]);
  const jsonLd = [organizationJsonLd(base), ...(Array.isArray(seo.jsonLd) ? seo.jsonLd : seo.jsonLd ? [seo.jsonLd] : [])];
  return { title, metas, canonical: base ? url : undefined, jsonLd };
}

/** Serialises head tags for the server-rendered document. JSON-LD is a data block, so it needs no CSP allowance. */
export function headHtml(seo: Seo, base = SITE_URL): string {
  const t = headTags(seo, base);
  return [
    `<title>${esc(t.title)}</title>`,
    ...t.metas.map(([attr, key, content]) => `<meta ${attr}="${key}" content="${esc(content)}" />`),
    t.canonical ? `<link rel="canonical" href="${esc(t.canonical)}" />` : '',
    ...t.jsonLd.map((block) => `<script type="application/ld+json" data-seo-jsonld>${JSON.stringify(block).replace(/</g, '\\u003c')}</script>`),
  ]
    .filter(Boolean)
    .join('\n    ');
}

function setMeta(attr: string, key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

/** Per-route metadata: written into the server HTML, and kept in sync on client navigation. */
export function useSeo(seo: Seo) {
  const collector = useContext(HeadContext);
  if (collector) collector.seo = seo; // server render

  const key = JSON.stringify(seo);
  useEffect(() => {
    const t = headTags(seo);
    document.title = t.title;
    for (const [attr, k, content] of t.metas) setMeta(attr, k, content);
    if (t.canonical) {
      let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.rel = 'canonical';
        document.head.appendChild(link);
      }
      link.href = t.canonical;
    }
    document.head.querySelectorAll('script[data-seo-jsonld]').forEach((s) => s.remove());
    for (const block of t.jsonLd) {
      const s = document.createElement('script');
      s.type = 'application/ld+json';
      s.dataset.seoJsonld = '';
      s.textContent = JSON.stringify(block).replace(/</g, '\\u003c');
      document.head.appendChild(s);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

/** Pages that are not found set a real 404 status on the server response. */
export function useHttpStatus(code: number) {
  const collector = useContext(HeadContext);
  if (collector) collector.status = code;
}

/** Built only from confirmed facts. No ratings or reviews are ever emitted. */
export function organizationJsonLd(base = SITE_URL): Record<string, unknown> {
  const address = factValue(business.address);
  const phone = factValue(business.phone);
  const email = factValue(business.email);
  const sameAs = [business.instagram, business.facebook, business.youtube, business.googleBusinessProfile].map((f) => factValue(f)).filter(Boolean);
  const out: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': address ? ['SportsActivityLocation', 'LocalBusiness'] : 'Organization',
    name: SITE_NAME,
    ...(base ? { url: base, logo: `${base}/favicon.svg` } : {}),
    ...(phone ? { telephone: phone } : {}),
    ...(email ? { email } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    founder: { '@type': 'Person', name: 'Megha Fadnavis' },
  };
  if (address) {
    out.address = {
      '@type': 'PostalAddress',
      streetAddress: [address.line1, address.line2].filter(Boolean).join(', '),
      addressLocality: address.city,
      addressRegion: address.region,
      postalCode: address.postalCode,
      addressCountry: address.country,
    };
    const geo = factValue(business.geo);
    if (geo) out.geo = { '@type': 'GeoCoordinates', latitude: geo.lat, longitude: geo.lng };
    const map = factValue(business.mapLink);
    if (map) out.hasMap = map;
    const area = factValue(business.serviceArea);
    if (area) out.areaServed = area;
    const hours = factValue(business.openingHours);
    if (hours) out.openingHours = hours;
  }
  return out;
}

export function breadcrumbJsonLd(items: { name: string; path: string }[], base = SITE_URL): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: `${base}${it.path}` })),
  };
}
