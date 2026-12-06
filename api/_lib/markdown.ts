import { marked } from 'marked';
import sanitizeHtml from './vendor/sanitize-html.js';

marked.setOptions({ gfm: true, breaks: false });

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

/**
 * Markdown → safe HTML for blog and service pages.
 * Admin input is trusted-ish, but output is still allow-listed so a pasted script, iframe or event handler can never run on the site.
 */
export function renderMarkdown(md: string): string {
  const raw = marked.parse(md ?? '', { async: false }) as string;
  const seen = new Map<string, number>();
  return sanitizeHtml(raw, {
    allowedTags: ['h2', 'h3', 'h4', 'p', 'br', 'hr', 'ul', 'ol', 'li', 'blockquote', 'strong', 'em', 'b', 'i', 'a', 'img', 'figure', 'figcaption', 'code', 'pre', 'table', 'thead', 'tbody', 'tr', 'th', 'td'],
    allowedAttributes: { a: ['href', 'title', 'rel', 'target'], img: ['src', 'alt', 'title', 'loading', 'decoding', 'width', 'height'], h2: ['id'], h3: ['id'], h4: ['id'], th: ['scope'] },
    allowedSchemes: ['https', 'http', 'mailto', 'tel'],
    allowedSchemesByTag: { img: ['https'] },
    allowProtocolRelative: false,
    transformTags: {
      // A page has one h1 (the title), so markdown "#" headings become h2.
      h1: 'h2',
      h5: 'h4',
      h6: 'h4',
      a: (tagName, attribs) => {
        const external = /^https?:\/\//.test(attribs.href ?? '');
        return { tagName, attribs: external ? { ...attribs, rel: 'noopener noreferrer', target: '_blank' } : attribs };
      },
      img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, loading: 'lazy', decoding: 'async', alt: attribs.alt ?? '' } }),
    },
    exclusiveFilter: () => false,
  }).replace(/<(h[234])>([\s\S]*?)<\/\1>/g, (_m, tag: string, inner: string) => {
    // Stable heading ids for deep links and a table of contents.
    const base = slug(inner) || 'section';
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    return `<${tag} id="${n ? `${base}-${n}` : base}">${inner}</${tag}>`;
  });
}

/** Plain-text excerpt from markdown (for meta descriptions when none is given). */
export function plainText(md: string, max = 160): string {
  const text = sanitizeHtml(marked.parse(md ?? '', { async: false }) as string, { allowedTags: [], allowedAttributes: {} })
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > max ? `${text.slice(0, max - 1).replace(/\s+\S*$/, '')}…` : text;
}

export function readingMinutes(md: string): number {
  const words = plainText(md, 1e9).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
