import { z } from 'zod';
import { newId, nowIso, query, run } from './db.js';
import { HttpError } from './http.js';
import { plainText, readingMinutes, renderMarkdown } from './markdown.js';

/* ───────── shared helpers ───────── */

/** URL slugs: lowercase ascii words joined by hyphens. */
export function slugify(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

const RESERVED = new Set(['new', 'admin', 'api', 'rss', 'rss-xml', 'feed', 'page', 'index']);

const slugField = z
  .string()
  .trim()
  .max(80)
  .transform(slugify)
  .refine((s) => s.length >= 2, 'Use at least two letters or numbers in the URL.')
  .refine((s) => !RESERVED.has(s), 'That URL is reserved. Please choose another.');

/** Forms send null or '' for empty optional fields: both mean "not set". */
const emptyToUndefined = (v: unknown) => (v === null || v === '' ? undefined : v);

const optionalText = (max: number) =>
  z
    .preprocess(emptyToUndefined, z.string().trim().max(max).optional())
    .transform((v) => (v ? v : null));


const httpsUrl = z
  .preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .max(1000)
      .refine((u) => /^https:\/\//.test(u) || u.startsWith('/'), 'Images must be uploaded or use an https:// address.')
      .optional(),
  )
  .transform((v) => (v ? v : null));

const status = z.enum(['draft', 'published']);
const list = (max: number) => z.array(z.string().trim().min(1).max(200)).max(max).default([]);

const parseJsonArray = (v: unknown): string[] => {
  try {
    const a = JSON.parse(String(v ?? '[]'));
    return Array.isArray(a) ? a.map(String) : [];
  } catch {
    return [];
  }
};

function fieldErrors(err: z.ZodError) {
  const errors: Record<string, string> = {};
  for (const i of err.issues) errors[String(i.path[0] ?? 'form')] ??= i.message;
  return errors;
}

async function ensureUniqueSlug(table: 'posts' | 'programs' | 'pages', slug: string, exceptId?: string) {
  const rows = await query<{ id: string }>(`SELECT id FROM ${table} WHERE slug = ?`, [slug]);
  if (rows[0] && rows[0].id !== exceptId) throw new HttpError(409, 'Another page already uses this URL.', { errors: { slug: 'Another page already uses this URL.' } });
}

/* ───────── Blog posts ───────── */

export const PostInput = z.object({
  title: z.string().trim().min(3, 'Give the post a title.').max(160),
  slug: slugField.optional(),
  excerpt: z.string().trim().max(400).default(''),
  bodyMd: z.string().max(200_000).default(''),
  coverUrl: httpsUrl,
  coverAlt: optionalText(250),
  tags: list(12),
  author: optionalText(120),
  seoTitle: optionalText(70),
  seoDescription: optionalText(170),
  status: status.default('draft'),
  publishedAt: z.iso.datetime({ offset: true }).optional(),
});

export type PostRow = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body_md: string;
  body_html: string;
  cover_url: string | null;
  cover_alt: string | null;
  tags: string;
  author: string | null;
  seo_title: string | null;
  seo_description: string | null;
  status: 'draft' | 'published';
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

/** Shape sent to the website (public) and the admin. */
export function postDto(r: PostRow, withBody = true) {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt || plainText(r.body_md),
    coverUrl: r.cover_url,
    coverAlt: r.cover_alt ?? '',
    tags: parseJsonArray(r.tags),
    author: r.author,
    seoTitle: r.seo_title,
    seoDescription: r.seo_description || r.excerpt || plainText(r.body_md),
    /** What the admin actually typed (empty = automatic). */
    seoDescriptionCustom: r.seo_description ?? '',
    status: r.status,
    publishedAt: r.published_at,
    updatedAt: r.updated_at,
    readingMinutes: readingMinutes(r.body_md),
    ...(withBody ? { bodyHtml: r.body_html, bodyMd: r.body_md } : {}),
  };
}
export type PostDto = ReturnType<typeof postDto>;

export async function savePost(input: unknown, id?: string) {
  const parsed = PostInput.safeParse(input);
  if (!parsed.success) throw new HttpError(400, 'Please check the highlighted fields.', { errors: fieldErrors(parsed.error) });
  const d = parsed.data;
  const slug = d.slug ?? slugify(d.title);
  if (slug.length < 2) throw new HttpError(400, 'Please check the highlighted fields.', { errors: { slug: 'Add a URL for this post.' } });
  await ensureUniqueSlug('posts', slug, id);

  const now = nowIso();
  const existing = id ? (await query<PostRow>('SELECT * FROM posts WHERE id = ?', [id]))[0] : undefined;
  if (id && !existing) throw new HttpError(404, 'Post not found.');
  // First publish sets the date; later edits keep it unless the admin changes it.
  const publishedAt = d.status === 'published' ? (d.publishedAt ?? existing?.published_at ?? now) : (existing?.published_at ?? null);
  const html = renderMarkdown(d.bodyMd);
  const values = [slug, d.title, d.excerpt, d.bodyMd, html, d.coverUrl, d.coverAlt, JSON.stringify(d.tags), d.author, d.seoTitle, d.seoDescription, d.status, publishedAt, now];

  if (existing) {
    await run(
      `UPDATE posts SET slug=?, title=?, excerpt=?, body_md=?, body_html=?, cover_url=?, cover_alt=?, tags=?, author=?, seo_title=?, seo_description=?, status=?, published_at=?, updated_at=? WHERE id=?`,
      [...values, existing.id],
    );
    return { id: existing.id, slug, previousSlug: existing.slug !== slug ? existing.slug : null, status: d.status };
  }
  const newPostId = newId();
  await run(
    `INSERT INTO posts (slug, title, excerpt, body_md, body_html, cover_url, cover_alt, tags, author, seo_title, seo_description, status, published_at, updated_at, id, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [...values, newPostId, now],
  );
  return { id: newPostId, slug, previousSlug: null, status: d.status };
}

export const getPostById = async (id: string) => (await query<PostRow>('SELECT * FROM posts WHERE id = ?', [id]))[0];
export const deletePost = async (id: string) => (await run('DELETE FROM posts WHERE id = ?', [id])) > 0;

export async function listPosts(opts: { publishedOnly: boolean; limit?: number; tag?: string }) {
  const where = opts.publishedOnly ? "WHERE status = 'published' AND published_at <= ?" : '';
  const args: (string | number)[] = opts.publishedOnly ? [nowIso()] : [];
  const rows = await query<PostRow>(
    `SELECT * FROM posts ${where} ORDER BY COALESCE(published_at, updated_at) DESC LIMIT ?`,
    [...args, opts.limit ?? 200],
  );
  const items = rows.map((r) => postDto(r, false));
  return opts.tag ? items.filter((p) => p.tags.includes(opts.tag!)) : items;
}

export async function getPublishedPost(slug: string) {
  const row = (await query<PostRow>("SELECT * FROM posts WHERE slug = ? AND status = 'published' AND published_at <= ?", [slug, nowIso()]))[0];
  return row ? postDto(row) : undefined;
}

/* ───────── Programs (service pages) ───────── */

const LEVELS = ['beginner', 'returning', 'intermediate', 'experienced'] as const;
const FORMATS = ['studio', 'online'] as const;
const ONLINE = ['live-group', 'live-1to1', 'on-demand'] as const;

export const ProgramInput = z.object({
  name: z.string().trim().min(2, 'Give the program a name.').max(120),
  slug: slugField.optional(),
  summary: z.string().trim().min(10, 'Add a one-sentence summary.').max(300),
  bodyMd: z.string().max(100_000).default(''),
  levels: z.array(z.enum(LEVELS)).min(1, 'Choose at least one level.'),
  durationMin: z.preprocess(emptyToUndefined, z.coerce.number().int().min(5).max(600).optional()),
  formats: z.array(z.enum(FORMATS)).min(1, 'Choose studio, online or both.'),
  onlineFormats: z.array(z.enum(ONLINE)).default([]),
  approach: z.string().trim().max(500).default(''),
  benefits: list(10),
  suitableFor: list(10),
  imageUrl: httpsUrl,
  imageAlt: optionalText(250),
  seoTitle: optionalText(70),
  seoDescription: optionalText(170),
  status: status.default('draft'),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export type ProgramRow = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  body_md: string;
  body_html: string;
  levels: string;
  duration_min: number | null;
  formats: string;
  online_formats: string;
  approach: string;
  benefits: string;
  suitable_for: string;
  image_url: string | null;
  image_alt: string | null;
  seo_title: string | null;
  seo_description: string | null;
  status: 'draft' | 'published';
  sort_order: number;
  is_sample: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

/** Matches the client's Program type (client/src/content/types.ts). */
export function programDto(r: ProgramRow) {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    summary: r.summary,
    bodyHtml: r.body_html,
    bodyMd: r.body_md,
    levels: parseJsonArray(r.levels),
    durationMin: r.duration_min ?? undefined,
    formats: parseJsonArray(r.formats),
    onlineFormats: parseJsonArray(r.online_formats),
    approach: r.approach,
    benefits: parseJsonArray(r.benefits),
    suitableFor: parseJsonArray(r.suitable_for),
    imageUrl: r.image_url,
    imageAlt: r.image_alt ?? '',
    seoTitle: r.seo_title,
    seoDescription: r.seo_description || r.summary,
    seoDescriptionCustom: r.seo_description ?? '',
    status: r.status === 'published' ? ('confirmed' as const) : ('pending' as const),
    publishStatus: r.status,
    sample: Boolean(r.is_sample),
    sortOrder: r.sort_order,
    updatedAt: r.updated_at,
  };
}
export type ProgramDto = ReturnType<typeof programDto>;

export async function saveProgram(input: unknown, id?: string) {
  const parsed = ProgramInput.safeParse(input);
  if (!parsed.success) throw new HttpError(400, 'Please check the highlighted fields.', { errors: fieldErrors(parsed.error) });
  const d = parsed.data;
  const slug = d.slug ?? slugify(d.name);
  await ensureUniqueSlug('programs', slug, id);
  const existing = id ? (await query<ProgramRow>('SELECT * FROM programs WHERE id = ?', [id]))[0] : undefined;
  if (id && !existing) throw new HttpError(404, 'Program not found.');
  const now = nowIso();
  const publishedAt = d.status === 'published' ? (existing?.published_at ?? now) : (existing?.published_at ?? null);
  const values = [
    slug, d.name, d.summary, d.bodyMd, renderMarkdown(d.bodyMd), JSON.stringify(d.levels), d.durationMin ?? null, JSON.stringify(d.formats),
    JSON.stringify(d.formats.includes('online') ? d.onlineFormats : []), d.approach, JSON.stringify(d.benefits), JSON.stringify(d.suitableFor),
    d.imageUrl, d.imageAlt, d.seoTitle, d.seoDescription, d.status, d.sortOrder, publishedAt, now,
  ];
  if (existing) {
    await run(
      `UPDATE programs SET slug=?, name=?, summary=?, body_md=?, body_html=?, levels=?, duration_min=?, formats=?, online_formats=?, approach=?, benefits=?, suitable_for=?, image_url=?, image_alt=?, seo_title=?, seo_description=?, status=?, sort_order=?, published_at=?, updated_at=?, is_sample=0 WHERE id=?`,
      [...values, existing.id],
    );
    return { id: existing.id, slug, previousSlug: existing.slug !== slug ? existing.slug : null, status: d.status };
  }
  const pid = newId();
  await run(
    `INSERT INTO programs (slug, name, summary, body_md, body_html, levels, duration_min, formats, online_formats, approach, benefits, suitable_for, image_url, image_alt, seo_title, seo_description, status, sort_order, published_at, updated_at, id, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [...values, pid, now],
  );
  return { id: pid, slug, previousSlug: null, status: d.status };
}

export const getProgramById = async (id: string) => (await query<ProgramRow>('SELECT * FROM programs WHERE id = ?', [id]))[0];
export const deleteProgram = async (id: string) => (await run('DELETE FROM programs WHERE id = ?', [id])) > 0;

export async function listPrograms(opts: { publishedOnly: boolean }) {
  const rows = await query<ProgramRow>(
    `SELECT * FROM programs ${opts.publishedOnly ? "WHERE status = 'published'" : ''} ORDER BY sort_order ASC, name ASC`,
  );
  return rows.map(programDto);
}

/* ───────── Custom pages (built by the studio from blocks) ───────── */

/**
 * Custom pages live at the top level (/yoga-for-pregnancy), so their address must not clash with a built-in page,
 * a folder of static files or an API path.
 */
export const PAGE_RESERVED = new Set([
  ...RESERVED,
  'services', 'locations', 'testimonials', 'our-story', 'programs', 'studio', 'online', 'schedule', 'instructors', 'gallery', 'contact',
  'faq', 'blog', 'journal', 'privacy', 'terms', 'images', 'assets', 'uploads', 'video', 'sitemap', 'sitemap-xml', 'robots', 'robots-txt',
  'llms', 'llms-txt', 'favicon', 'og-image', '404', 'home', 'about',
]);

const pageSlugField = slugField.refine((s) => !PAGE_RESERVED.has(s), 'That address is already used by the website. Please choose another.');

const blockId = z.string().trim().min(1).max(40);
const imageUrl = z
  .string()
  .trim()
  .min(1, 'Upload a photo.')
  .max(1000)
  .refine((u) => /^https:\/\//.test(u) || u.startsWith('/'), 'Images must be uploaded or use an https:// address.');
const shortText = (max: number) => z.string().trim().max(max).default('');

export const PageBlock = z.discriminatedUnion('type', [
  z.object({ id: blockId, type: z.literal('text'), heading: shortText(160), bodyMd: z.string().max(60_000).default('') }),
  z.object({ id: blockId, type: z.literal('image'), url: imageUrl, alt: shortText(250), caption: shortText(250) }),
  z.object({
    id: blockId,
    type: z.literal('imageText'),
    heading: shortText(160),
    bodyMd: z.string().max(30_000).default(''),
    url: imageUrl,
    alt: shortText(250),
    imageSide: z.enum(['left', 'right']).default('left'),
  }),
  z.object({
    id: blockId,
    type: z.literal('cta'),
    heading: z.string().trim().min(2, 'Add a heading for the call to action.').max(160),
    text: shortText(400),
    action: z.enum(['book', 'call', 'whatsapp', 'link']).default('book'),
    label: shortText(60),
    href: shortText(500).refine((h) => !h || /^https:\/\//.test(h) || /^\/[a-z0-9/_-]*(\?[^\s]*)?$/i.test(h), 'Use a page address like /contact or a full https:// link.'),
  }),
  z.object({
    id: blockId,
    type: z.literal('faq'),
    heading: shortText(160),
    items: z
      .array(z.object({ q: z.string().trim().min(3, 'Write the question.').max(300), a: z.string().trim().min(2, 'Write the answer.').max(2000) }))
      .min(1, 'Add at least one question.')
      .max(30),
  }),
  z.object({
    id: blockId,
    type: z.literal('gallery'),
    heading: shortText(160),
    images: z.array(z.object({ url: imageUrl, alt: shortText(250) })).min(1, 'Add at least one photo.').max(40),
  }),
]);
export type PageBlockInput = z.infer<typeof PageBlock>;

export const PageInput = z.object({
  title: z.string().trim().min(2, 'Give the page a title.').max(120),
  slug: pageSlugField.optional(),
  intro: z.string().trim().max(400).default(''),
  heroUrl: httpsUrl,
  heroAlt: optionalText(250),
  blocks: z.array(PageBlock).max(60, 'A page can have up to 60 blocks.').default([]),
  showIn: z.enum(['none', 'menu', 'footer']).default('none'),
  navLabel: optionalText(30),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  seoTitle: optionalText(70),
  seoDescription: optionalText(170),
  status: status.default('draft'),
});

export type PageRow = {
  id: string;
  slug: string;
  title: string;
  intro: string;
  hero_url: string | null;
  hero_alt: string | null;
  blocks: string;
  show_in: 'none' | 'menu' | 'footer';
  nav_label: string | null;
  sort_order: number;
  seo_title: string | null;
  seo_description: string | null;
  status: 'draft' | 'published';
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

/** Stored blocks carry their rendered HTML, so the website never renders markdown at request time. */
type StoredBlock = PageBlockInput & { bodyHtml?: string };

const parseBlocks = (v: string): StoredBlock[] => {
  try {
    const a = JSON.parse(v);
    return Array.isArray(a) ? a : [];
  } catch {
    return [];
  }
};

function firstText(blocks: StoredBlock[]): string {
  for (const b of blocks) if ((b.type === 'text' || b.type === 'imageText') && b.bodyMd) return plainText(b.bodyMd);
  return '';
}

/** Matches the client's CustomPage type (client/src/content/types.ts). */
export function pageDto(r: PageRow, withBlocks = true) {
  const blocks = parseBlocks(r.blocks);
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    intro: r.intro,
    heroUrl: r.hero_url,
    heroAlt: r.hero_alt ?? '',
    showIn: r.show_in,
    navLabel: r.nav_label || r.title,
    navLabelCustom: r.nav_label ?? '',
    sortOrder: r.sort_order,
    seoTitle: r.seo_title,
    seoDescription: r.seo_description || r.intro || firstText(blocks),
    seoDescriptionCustom: r.seo_description ?? '',
    publishStatus: r.status,
    updatedAt: r.updated_at,
    ...(withBlocks ? { blocks } : {}),
  };
}
export type PageDto = ReturnType<typeof pageDto>;

export async function savePage(input: unknown, id?: string) {
  const parsed = PageInput.safeParse(input);
  if (!parsed.success) {
    // Block errors are reported against the block (blocks.3) so the editor can point at it.
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) {
      const key = i.path[0] === 'blocks' && typeof i.path[1] === 'number' ? `blocks.${i.path[1]}` : String(i.path[0] ?? 'form');
      errors[key] ??= i.message;
    }
    throw new HttpError(400, 'Please check the highlighted fields.', { errors });
  }
  const d = parsed.data;
  const slug = d.slug ?? slugify(d.title);
  if (slug.length < 2 || PAGE_RESERVED.has(slug)) {
    throw new HttpError(400, 'Please check the highlighted fields.', { errors: { slug: 'That address is already used by the website. Please choose another.' } });
  }
  await ensureUniqueSlug('pages', slug, id);
  const existing = id ? (await query<PageRow>('SELECT * FROM pages WHERE id = ?', [id]))[0] : undefined;
  if (id && !existing) throw new HttpError(404, 'Page not found.');
  const now = nowIso();
  const publishedAt = d.status === 'published' ? (existing?.published_at ?? now) : (existing?.published_at ?? null);
  const blocks: StoredBlock[] = d.blocks.map((b) => (b.type === 'text' || b.type === 'imageText' ? { ...b, bodyHtml: renderMarkdown(b.bodyMd) } : b));
  const values = [
    slug, d.title, d.intro, d.heroUrl, d.heroAlt, JSON.stringify(blocks), d.showIn, d.navLabel, d.sortOrder, d.seoTitle, d.seoDescription, d.status, publishedAt, now,
  ];
  if (existing) {
    await run(
      `UPDATE pages SET slug=?, title=?, intro=?, hero_url=?, hero_alt=?, blocks=?, show_in=?, nav_label=?, sort_order=?, seo_title=?, seo_description=?, status=?, published_at=?, updated_at=? WHERE id=?`,
      [...values, existing.id],
    );
    return { id: existing.id, slug, previousSlug: existing.slug !== slug ? existing.slug : null, status: d.status };
  }
  const pid = newId();
  await run(
    `INSERT INTO pages (slug, title, intro, hero_url, hero_alt, blocks, show_in, nav_label, sort_order, seo_title, seo_description, status, published_at, updated_at, id, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [...values, pid, now],
  );
  return { id: pid, slug, previousSlug: null, status: d.status };
}

export const getPageById = async (id: string) => (await query<PageRow>('SELECT * FROM pages WHERE id = ?', [id]))[0];
export const deletePage = async (id: string) => (await run('DELETE FROM pages WHERE id = ?', [id])) > 0;

/** Without blocks: for the admin list, menus, footer and sitemap. */
export async function listPages(opts: { publishedOnly: boolean }) {
  const rows = await query<PageRow>(`SELECT * FROM pages ${opts.publishedOnly ? "WHERE status = 'published'" : ''} ORDER BY sort_order ASC, title ASC`);
  return rows.map((r) => pageDto(r, false));
}

export async function getPublishedPage(slug: string) {
  const row = (await query<PageRow>("SELECT * FROM pages WHERE slug = ? AND status = 'published'", [slug]))[0];
  return row ? pageDto(row) : undefined;
}
