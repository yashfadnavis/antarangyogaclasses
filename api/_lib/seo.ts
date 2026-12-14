import { STATIC_ROUTES } from '../../client/src/lib/routes.js';
import { listPages, listPosts, listPrograms } from './content.js';

const xml = (s: string) => s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!);

export const LEGAL = new Set(['/privacy', '/terms']);

/** Everything a crawler should know about: static pages + published service pages + published posts. */
export async function indexableUrls() {
  const [programs, posts, custom] = await Promise.all([listPrograms({ publishedOnly: true }), listPosts({ publishedOnly: true }), listPages({ publishedOnly: true })]);
  const realPrograms = programs.filter((p) => !p.sample);
  return {
    pages: [...STATIC_ROUTES, '/blog'],
    custom: custom.map((p) => ({ path: `/${p.slug}`, title: p.title, description: p.seoDescription, updated: p.updatedAt })),
    programs: realPrograms.map((p) => ({ path: `/programs/${p.slug}`, title: p.name, description: p.seoDescription, updated: p.updatedAt })),
    posts: posts.map((p) => ({ path: `/blog/${p.slug}`, title: p.title, description: p.seoDescription, updated: p.updatedAt, published: p.publishedAt, tags: p.tags })),
  };
}

export async function sitemapXml(base: string) {
  const { pages, custom, programs, posts } = await indexableUrls();
  const latest = [...programs, ...posts].map((x) => x.updated).sort().pop();
  const entry = (path: string, lastmod?: string | null) =>
    `  <url><loc>${xml(base + (path === '/' ? '/' : path))}</loc>${lastmod ? `<lastmod>${lastmod.slice(0, 10)}</lastmod>` : ''}</url>`;
  const lines = [
    ...pages.map((p) => entry(p, p === '/' || p === '/blog' || p === '/programs' ? latest : undefined)),
    ...custom.map((p) => entry(p.path, p.updated)),
    ...programs.map((p) => entry(p.path, p.updated)),
    ...posts.map((p) => entry(p.path, p.updated)),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${lines.join('\n')}\n</urlset>\n`;
}

export function robotsTxt(base: string) {
  return [
    '# Antarang Yoga Classes',
    '# All search engines and AI assistants are welcome to read public pages.',
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /admin',
    '',
    ...(base ? [`Sitemap: ${base}/sitemap.xml`] : []),
    '',
  ].join('\n');
}

/** llms.txt (llmstxt.org proposal): a plain-language map of the site for AI assistants. Optional, harmless. */
export async function llmsTxt(base: string) {
  const { custom, programs, posts } = await indexableUrls();
  const pageNames: Record<string, string> = {
    '/': 'Home: top rated yoga classes in Bhopal, for all age groups',
    '/services': 'Services: yoga for back pain, diabetes, weight loss, stress, kids, and a personal yoga trainer at home',
    '/locations': 'Locations: studio address in Gautam Nagar, Bhopal, map and directions',
    '/testimonials': 'Testimonials: reviews from students in Bhopal',
    '/our-story': 'Our story and teaching approach',
    '/programs': 'All yoga programs, with level, length and studio/online availability',
    '/studio': 'Practising in the studio, first visit, how to find us',
    '/online': 'Online yoga: live group classes, live one-to-one, recorded classes',
    '/schedule': 'Weekly timetable and pricing',
    '/instructors': 'Teachers and their qualifications',
    '/faq': 'Frequently asked questions',
    '/contact': 'Enquire or request a trial class',
    '/blog': 'Journal: articles on yoga practice',
  };
  const out = [
    '# Antarang Yoga Classes',
    '',
    '> Yoga classes in Bhopal for all age groups: group classes at the Gautam Nagar studio, a personal yoga trainer at home, and online classes (live group, live one-to-one, recorded).',
    '',
    '## Pages',
    ...Object.entries(pageNames).map(([p, d]) => `- [${d.split(':')[0]}](${base}${p}): ${d}`),
  ];
  if (custom.length) out.push(...custom.map((p) => `- [${p.title}](${base}${p.path}): ${p.description}`));
  if (programs.length) out.push('', '## Programs', ...programs.map((p) => `- [${p.title}](${base}${p.path}): ${p.description}`));
  if (posts.length) out.push('', '## Journal', ...posts.slice(0, 50).map((p) => `- [${p.title}](${base}${p.path}): ${p.description}`));
  return out.join('\n') + '\n';
}

export async function rssXml(base: string) {
  const posts = await listPosts({ publishedOnly: true, limit: 50 });
  const items = posts
    .map(
      (p) => `    <item>
      <title>${xml(p.title)}</title>
      <link>${xml(`${base}/blog/${p.slug}`)}</link>
      <guid isPermaLink="true">${xml(`${base}/blog/${p.slug}`)}</guid>
      <pubDate>${new Date(p.publishedAt ?? p.updatedAt).toUTCString()}</pubDate>
      <description>${xml(p.seoDescription ?? '')}</description>
${p.tags.map((t) => `      <category>${xml(t)}</category>`).join('\n')}
    </item>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Antarang Yoga Classes: Journal</title>
    <link>${xml(`${base}/blog`)}</link>
    <atom:link href="${xml(`${base}/blog/rss.xml`)}" rel="self" type="application/rss+xml" />
    <description>Articles on yoga practice from Antarang Yoga Classes.</description>
    <language>en-IN</language>
${items}
  </channel>
</rss>
`;
}
