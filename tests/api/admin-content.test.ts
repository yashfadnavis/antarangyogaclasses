import { beforeAll, describe, expect, it } from 'vitest';
import { ADMIN, loginCookie, req, setupTestEnv } from './helpers';

setupTestEnv();
const session = await import('../../api/admin/session');
const posts = await import('../../api/admin/posts');
const programs = await import('../../api/admin/programs');
const content = await import('../../api/content');
const discovery = await import('../../api/discovery');
const upload = await import('../../api/admin/upload');
const pages = await import('../../api/admin/pages');

const origin = { origin: 'https://antarang.example' };

describe('admin session', () => {
  it('rejects wrong credentials with a generic message', async () => {
    const res = await session.POST(req('POST', '/api/admin/session', { email: ADMIN.email, password: 'nope' }, origin));
    expect(res.status).toBe(401);
    expect((await res.json()).error).toMatch(/do not match/);
  });

  it('signs in with an HttpOnly, SameSite=Strict cookie and reports the admin', async () => {
    const res = await session.POST(req('POST', '/api/admin/session', ADMIN, origin));
    expect(res.status).toBe(200);
    const set = res.headers.get('set-cookie')!;
    expect(set).toMatch(/HttpOnly/);
    expect(set).toMatch(/SameSite=Strict/);
    const me = await (await session.GET(req('GET', '/api/admin/session', undefined, { cookie: set.split(';')[0] }))).json();
    expect(me.admin.email).toBe(ADMIN.email);
  });

  it('ignores forged cookies', async () => {
    const me = await (await session.GET(req('GET', '/api/admin/session', undefined, { cookie: 'antarang_admin=eyJhbGciOiJub25lIn0.eyJyb2xlIjoiYWRtaW4ifQ.' }))).json();
    expect(me.admin).toBeNull();
  });

  it('locks out repeated failures from one IP', async () => {
    const h = { ...origin, 'x-forwarded-for': '172.16.0.9' };
    let last = 0;
    for (let i = 0; i < 9; i++) last = (await session.POST(req('POST', '/api/admin/session', { email: ADMIN.email, password: `bad${i}` }, h))).status;
    expect(last).toBe(429);
  });
});

describe('blog posts', () => {
  let cookie = '';
  beforeAll(async () => {
    cookie = await loginCookie();
  });
  const auth = () => ({ cookie, ...origin });

  it('requires a session for every admin method', async () => {
    expect((await posts.GET(req('GET', '/api/admin/posts'))).status).toBe(401);
    expect((await posts.POST(req('POST', '/api/admin/posts', { title: 'x' }, origin))).status).toBe(401);
  });

  it('creates a draft that is not public, then publishes it', async () => {
    const created = await posts.POST(req('POST', '/api/admin/posts', { title: 'Breathing for Beginners', bodyMd: '# Start here\n\nSit **tall**.', tags: ['breath'] }, auth()));
    expect(created.status).toBe(201);
    const { id, slug } = await created.json();
    expect(slug).toBe('breathing-for-beginners');

    expect((await content.GET(req('GET', `/api/content?type=post&slug=${slug}`))).status).toBe(404);
    const sitemapDraft = await (await discovery.GET(req('GET', '/api/discovery?file=sitemap'))).text();
    expect(sitemapDraft).not.toContain(slug);

    const pub = await posts.PUT(req('PUT', `/api/admin/posts?id=${id}`, { title: 'Breathing for Beginners', bodyMd: '# Start here\n\nSit **tall**.', tags: ['breath'], status: 'published' }, auth()));
    expect(pub.status).toBe(200);
    const post = (await (await content.GET(req('GET', `/api/content?type=post&slug=${slug}`))).json()).post;
    expect(post.bodyHtml).toContain('<h2 id="start-here">Start here</h2>');
    expect(post.bodyHtml).toContain('<strong>tall</strong>');
    expect(post.publishedAt).toBeTruthy();

    const sitemap = await (await discovery.GET(req('GET', '/api/discovery?file=sitemap'))).text();
    expect(sitemap).toContain(`<loc>https://antarang.example/blog/${slug}</loc>`);
    expect(await (await discovery.GET(req('GET', '/api/discovery?file=rss'))).text()).toContain(`/blog/${slug}`);
    expect(await (await discovery.GET(req('GET', '/api/discovery?file=llms'))).text()).toContain('Breathing for Beginners');
  });

  it('sanitises dangerous markdown/HTML', async () => {
    const res = await posts.POST(
      req('POST', '/api/admin/posts', {
        title: 'Unsafe content test',
        status: 'published',
        bodyMd: '<script>alert(1)</script>\n\n<img src="x" onerror="alert(2)">\n\n[click](javascript:alert(3))\n\n<iframe src="https://evil"></iframe>\n\n![ok](https://img.example/a.jpg)',
      }, auth()),
    );
    const { slug } = await res.json();
    const html = (await (await content.GET(req('GET', `/api/content?type=post&slug=${slug}`))).json()).post.bodyHtml as string;
    expect(html).not.toMatch(/<script|onerror|javascript:|<iframe/i);
    expect(html).toContain('src="https://img.example/a.jpg"');
    expect(html).toContain('loading="lazy"');
  });

  it('enforces unique and non-reserved URLs', async () => {
    const dupe = await posts.POST(req('POST', '/api/admin/posts', { title: 'Breathing for Beginners' }, auth()));
    expect(dupe.status).toBe(409);
    const reserved = await posts.POST(req('POST', '/api/admin/posts', { title: 'Anything', slug: 'admin' }, auth()));
    expect(reserved.status).toBe(400);
    expect((await reserved.json()).errors.slug).toBeTruthy();
  });

  it('rejects non-https cover images', async () => {
    const res = await posts.POST(req('POST', '/api/admin/posts', { title: 'Cover test', coverUrl: 'http://insecure.example/a.jpg' }, auth()));
    expect(res.status).toBe(400);
  });
});

describe('programs (service pages)', () => {
  let cookie = '';
  beforeAll(async () => {
    cookie = await loginCookie();
  });

  it('validates, publishes and appears in the public list and sitemap', async () => {
    const bad = await programs.POST(req('POST', '/api/admin/programs', { name: 'X' }, { cookie, ...origin }));
    expect(bad.status).toBe(400);
    const res = await programs.POST(
      req('POST', '/api/admin/programs', {
        name: 'Prenatal Yoga',
        summary: 'Gentle practice for every trimester.',
        levels: ['beginner'],
        formats: ['studio', 'online'],
        onlineFormats: ['live-group'],
        durationMin: 60,
        benefits: ['Calmer breath'],
        status: 'published',
      }, { cookie, ...origin }),
    );
    expect(res.status).toBe(201);
    const list = (await (await content.GET(req('GET', '/api/content?type=programs'))).json()).programs;
    expect(list[0]).toMatchObject({ slug: 'prenatal-yoga', status: 'confirmed', formats: ['studio', 'online'], durationMin: 60 });
    expect(await (await discovery.GET(req('GET', '/api/discovery?file=sitemap'))).text()).toContain('/programs/prenatal-yoga');
  });
});

describe('discovery files', () => {
  it('robots.txt allows crawlers, hides admin and api, points to sitemap', async () => {
    const robots = await (await discovery.GET(req('GET', '/api/discovery?file=robots'))).text();
    expect(robots).toContain('Allow: /');
    expect(robots).toContain('Disallow: /admin');
    expect(robots).toContain('Disallow: /api/');
    expect(robots).toContain('Sitemap: https://antarang.example/sitemap.xml');
  });
});

describe('upload', () => {
  it('rejects files that are not real images', async () => {
    const cookie = await loginCookie();
    const form = new FormData();
    form.append('file', new File(['<?php echo 1; ?>'], 'shell.jpg', { type: 'image/jpeg' }));
    const res = await upload.POST(new Request('https://antarang.example/api/admin/upload', { method: 'POST', body: form, headers: { cookie, origin: 'https://antarang.example' } }));
    expect(res.status).toBe(415);
  });
});

describe('form payloads from the admin UI', () => {
  it('accepts null/empty optional fields (as the editor sends them)', async () => {
    const cookie = await loginCookie();
    const post = await posts.POST(
      req('POST', '/api/admin/posts', { title: 'Null fields post', coverUrl: null, coverAlt: '', author: '', seoTitle: '', seoDescription: '', tags: [], status: 'draft' }, { cookie, origin: 'https://antarang.example' }),
    );
    expect(post.status).toBe(201);
    const program = await programs.POST(
      req('POST', '/api/admin/programs', { name: 'Null fields program', summary: 'A summary long enough.', levels: ['beginner'], formats: ['studio'], imageUrl: null, imageAlt: '', durationMin: null, seoTitle: '', seoDescription: '' }, { cookie, origin: 'https://antarang.example' }),
    );
    expect(program.status).toBe(201);
  });
});

describe('custom pages', () => {
  let cookie = '';
  beforeAll(async () => {
    cookie = await loginCookie();
  });
  const auth = () => ({ cookie, ...origin });
  const blocks = [
    { id: 'a', type: 'text', heading: 'Why it helps', bodyMd: 'Gentle **movement**.\n\n<script>alert(1)</script>' },
    { id: 'b', type: 'faq', heading: 'Questions', items: [{ q: 'Is it safe?', a: 'Tell your teacher first.' }] },
    { id: 'c', type: 'cta', heading: 'Start this week', action: 'whatsapp' },
  ];

  it('requires a session', async () => {
    expect((await pages.GET(req('GET', '/api/admin/pages'))).status).toBe(401);
    expect((await pages.POST(req('POST', '/api/admin/pages', { title: 'x' }, origin))).status).toBe(401);
  });

  it('refuses addresses used by built-in pages', async () => {
    const res = await pages.POST(req('POST', '/api/admin/pages', { title: 'Gallery', blocks: [] }, auth()));
    expect(res.status).toBe(400);
    expect((await res.json()).errors.slug).toMatch(/already used/);
    const res2 = await pages.POST(req('POST', '/api/admin/pages', { title: 'Anything', slug: 'contact' }, auth()));
    expect(res2.status).toBe(400);
  });

  it('points block errors at the block', async () => {
    const res = await pages.POST(req('POST', '/api/admin/pages', { title: 'Broken', blocks: [{ id: 'x', type: 'image', url: '' }] }, auth()));
    expect(res.status).toBe(400);
    expect((await res.json()).errors['blocks.0']).toBeTruthy();
  });

  it('keeps drafts private, publishes, sanitises text and lists the page in the sitemap and menu data', async () => {
    const created = await pages.POST(req('POST', '/api/admin/pages', { title: 'Yoga for Pregnancy', intro: 'Gentle classes.', blocks, showIn: 'menu', navLabel: 'Pregnancy' }, auth()));
    expect(created.status).toBe(201);
    const { id, slug } = await created.json();
    expect(slug).toBe('yoga-for-pregnancy');
    expect((await content.GET(req('GET', `/api/content?type=page&slug=${slug}`))).status).toBe(404);

    const put = await pages.PUT(req('PUT', `/api/admin/pages?id=${id}`, { title: 'Yoga for Pregnancy', intro: 'Gentle classes.', blocks, showIn: 'menu', navLabel: 'Pregnancy', status: 'published' }, auth()));
    expect(put.status).toBe(200);
    const { page } = await (await content.GET(req('GET', `/api/content?type=page&slug=${slug}`))).json();
    expect(page.blocks).toHaveLength(3);
    expect(page.blocks[0].bodyHtml).toContain('<strong>movement</strong>');
    expect(page.blocks[0].bodyHtml).not.toContain('<script');
    const list = await (await content.GET(req('GET', '/api/content?type=pages'))).json();
    expect(list.pages[0]).toMatchObject({ slug, showIn: 'menu', navLabel: 'Pregnancy' });
    expect(list.pages[0].blocks).toBeUndefined();
    const sitemap = await (await discovery.GET(req('GET', '/api/discovery?file=sitemap'))).text();
    expect(sitemap).toContain(`https://antarang.example/${slug}</loc>`);

    expect((await pages.POST(req('POST', '/api/admin/pages', { title: 'Yoga for Pregnancy' }, auth()))).status).toBe(409);
    expect((await pages.DELETE(req('DELETE', `/api/admin/pages?id=${id}`, undefined, auth()))).status).toBe(200);
    expect((await content.GET(req('GET', `/api/content?type=page&slug=${slug}`))).status).toBe(404);
  });
});
