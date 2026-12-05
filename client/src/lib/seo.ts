import { useEffect } from 'react';
import { business, factValue } from '../content/business';

export const SITE_NAME = 'Antarang Yoga Classes';
const SITE_URL = (import.meta.env.ANTARANG_SITE_URL || factValue(business.siteUrl) || '').replace(/\/$/, '');

type Seo = {
  title: string;
  description: string;
  path: string;
  image?: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  noindex?: boolean;
};

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

function setLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.rel = rel;
    document.head.appendChild(el);
  }
  el.href = href;
}

/** Per-route metadata. Rendered into static HTML at build time by tools/prerender.mjs. */
export function useSeo({ title, description, path, image = '/og-image.jpg', jsonLd, noindex }: Seo) {
  useEffect(() => {
    const full = path === '/' ? `${SITE_NAME} | Yoga in the studio and online` : `${title} | ${SITE_NAME}`;
    document.title = full;
    const url = `${SITE_URL}${path}`;
    setMeta('name', 'description', description);
    setMeta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow');
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:site_name', SITE_NAME);
    setMeta('property', 'og:title', full);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:locale', 'en_IN');
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', full);
    setMeta('name', 'twitter:description', description);
    if (SITE_URL) {
      setLink('canonical', url);
      setMeta('property', 'og:url', url);
      setMeta('property', 'og:image', `${SITE_URL}${image}`);
      setMeta('name', 'twitter:image', `${SITE_URL}${image}`);
    }

    document.head.querySelectorAll('script[data-seo-jsonld]').forEach((s) => s.remove());
    const blocks = [organizationJsonLd(), ...(Array.isArray(jsonLd) ? jsonLd : jsonLd ? [jsonLd] : [])];
    for (const block of blocks) {
      const s = document.createElement('script');
      s.type = 'application/ld+json';
      s.dataset.seoJsonld = '';
      s.textContent = JSON.stringify(block).replace(/</g, '\\u003c');
      document.head.appendChild(s);
    }
  }, [title, description, path, image, jsonLd, noindex]);
}

/** Built only from confirmed facts. No ratings or reviews are ever emitted. */
export function organizationJsonLd(): Record<string, unknown> {
  const address = factValue(business.address);
  const phone = factValue(business.phone);
  const email = factValue(business.email);
  const sameAs = [business.instagram, business.facebook, business.youtube, business.googleBusinessProfile]
    .map((f) => factValue(f))
    .filter(Boolean);
  const base: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': address ? ['SportsActivityLocation', 'LocalBusiness'] : 'Organization',
    name: SITE_NAME,
    ...(SITE_URL ? { url: SITE_URL, logo: `${SITE_URL}/favicon.svg` } : {}),
    ...(phone ? { telephone: phone } : {}),
    ...(email ? { email } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
  if (address) {
    base.address = {
      '@type': 'PostalAddress',
      streetAddress: [address.line1, address.line2].filter(Boolean).join(', '),
      addressLocality: address.city,
      addressRegion: address.region,
      postalCode: address.postalCode,
      addressCountry: address.country,
    };
    const hours = factValue(business.openingHours);
    if (hours) base.openingHours = hours;
  }
  return base;
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: `${SITE_URL}${it.path}` })),
  };
}
