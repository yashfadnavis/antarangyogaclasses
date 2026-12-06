import { test, expect, type Page } from '@playwright/test';

const ADMIN = { email: process.env.E2E_ADMIN_EMAIL!, password: process.env.E2E_ADMIN_PASSWORD! };

async function signIn(page: Page) {
  await page.goto('/admin');
  await page.getByLabel('Email').fill(ADMIN.email);
  await page.getByLabel('Password').fill(ADMIN.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Overview' })).toBeVisible();
}

test.describe('admin panel', () => {
  test('is not indexable and rejects wrong passwords', async ({ page, request }) => {
    const res = await request.get('/admin');
    expect(res.headers()['x-robots-tag']).toContain('noindex');
    expect(await res.text()).toContain('<title>Admin | Antarang Yoga Classes</title>');
    await page.goto('/admin');
    await page.getByLabel('Email').fill(ADMIN.email);
    await page.getByLabel('Password').fill('definitely-wrong');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByRole('alert')).toContainText('do not match');
  });

  test('publish a journal article: it is server-rendered, in the sitemap, RSS and llms.txt', async ({ page, request }) => {
    await signIn(page);
    await page.getByRole('navigation', { name: 'Admin sections' }).getByRole('link', { name: 'Journal' }).click();
    await page.getByRole('link', { name: /New article/ }).click();
    const title = `Morning breath practice ${Date.now()}`;
    await page.getByRole('textbox', { name: /^Title\b/ }).fill(title);
    await page.getByLabel('Summary').fill('A five-minute breathing routine to start the day.');
    await page.locator('#post-body').fill('## Why mornings\n\nSit **comfortably** and breathe slowly.\n\n- Inhale for four\n- Exhale for six');
    await page.getByLabel(/Topics/).fill('breath, beginners');
    await page.getByRole('button', { name: 'Publish' }).click();
    await expect(page.getByRole('status')).toContainText('Published');
    await expect(page).toHaveURL(/\/admin\/journal\/[0-9a-f-]+$/);

    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    // Server-rendered HTML (what Google and AI crawlers receive, no JavaScript needed)
    const html = await (await request.get(`/blog/${slug}`)).text();
    expect(html).toContain(`<h1`);
    expect(html).toContain(title);
    expect(html).toContain('<h2 id="why-mornings">Why mornings</h2>');
    expect(html).toContain('"@type":"BlogPosting"');
    expect(html).toMatch(/<link rel="canonical"|<meta name="robots" content="index/);
    expect(await (await request.get('/sitemap.xml')).text()).toContain(`/blog/${slug}`);
    expect(await (await request.get('/blog/rss.xml')).text()).toContain(title);
    expect(await (await request.get('/llms.txt')).text()).toContain(title);

    // Visible on the site
    await page.goto('/blog');
    await expect(page.getByRole('link', { name: title })).toBeVisible();
  });

  test('drafts never leak to the public site', async ({ page, request }) => {
    await signIn(page);
    await page.goto('/admin/journal/new');
    const title = `Unfinished draft ${Date.now()}`;
    await page.getByRole('textbox', { name: /^Title\b/ }).fill(title);
    await page.getByRole('button', { name: 'Save draft' }).click();
    await expect(page.getByRole('status')).toContainText('Draft saved');
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    expect((await request.get(`/blog/${slug}`)).status()).toBe(404);
    expect(await (await request.get('/sitemap.xml')).text()).not.toContain(slug);
  });

  test('create a program: appears on Programs, in the enquiry form and the sitemap', async ({ page, request }) => {
    await signIn(page);
    await page.goto('/admin/programs/new');
    const name = `Chair Yoga ${Date.now() % 100000}`;
    await page.getByLabel('Program name').fill(name);
    await page.getByLabel('One-sentence summary').fill('Gentle seated yoga, ideal for older students and desk workers.');
    await page.getByRole('checkbox', { name: 'Beginner' }).check();
    await page.getByRole('checkbox', { name: 'In the studio' }).check();
    await page.getByLabel('Length (minutes)').fill('45');
    await page.getByRole('button', { name: 'Publish' }).click();
    await expect(page.getByRole('status')).toContainText('Published');

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const html = await (await request.get(`/programs/${slug}`)).text();
    expect(html).toContain(name);
    expect(html).toContain('"@type":"Service"');
    expect(await (await request.get('/sitemap.xml')).text()).toContain(`/programs/${slug}`);
    await page.goto('/contact');
    await expect(page.getByLabel(/Program you’re interested in/).locator('option', { hasText: name })).toHaveCount(1);
  });

  test('validation errors are shown on the field', async ({ page }) => {
    await signIn(page);
    await page.goto('/admin/programs/new');
    await page.getByRole('button', { name: 'Publish' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'check the highlighted fields' })).toBeVisible();
    await expect(page.getByText('Give the program a name.')).toBeVisible();
  });

  test('enquiries inbox: new lead appears, status can be changed', async ({ page }) => {
    // A visitor sends an enquiry
    await page.goto('/contact');
    const form = page.locator('#enquire form');
    await form.getByRole('radio', { name: /In the studio/ }).check();
    const name = `Inbox Lead ${Date.now() % 100000}`;
    await form.getByLabel(/Your name/).fill(name);
    await form.getByLabel(/^Phone/).fill(`9${String(Date.now()).slice(-9)}`);
    await form.getByRole('checkbox', { name: /I agree/ }).check();
    await page.waitForTimeout(2700);
    await form.getByRole('button', { name: /Send/ }).click();
    await expect(page.getByRole('heading', { name: /Thank you/ })).toBeVisible();

    await signIn(page);
    await page.getByRole('navigation', { name: 'Admin sections' }).getByRole('link', { name: 'Enquiries' }).click();
    await page.getByRole('button', { name: new RegExp(name) }).click();
    await page.getByRole('combobox', { name: 'Status' }).selectOption('contacted');
    await page.getByRole('button', { name: /^Contacted/ }).click();
    await expect(page.getByRole('button', { name: new RegExp(name) })).toBeVisible();
  });

  test('signing out ends the session', async ({ page, request }) => {
    await signIn(page);
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page.getByRole('heading', { name: /Sign in/ })).toBeVisible();
    expect((await request.get('/api/admin/enquiries')).status()).toBe(401);
  });
});
