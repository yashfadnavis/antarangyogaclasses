import { test, expect } from '@playwright/test';
import { createClient } from '@libsql/client';
import { expectSuccess, fillEnquiry, submit, uniquePhone } from './helpers';

const DB = process.env.E2E_DB!;

test.describe('user journeys', () => {
  test('studio student: home → studio → program → enquiry → stored', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Explore studio classes' }).first().click();
    await expect(page.getByRole('heading', { level: 1, name: /Practise in the studio/ })).toBeVisible();

    await page.getByRole('heading', { name: 'Studio programs.' }).scrollIntoViewIfNeeded();
    const firstProgram = page.locator('article').getByRole('link').first();
    const programName = (await firstProgram.textContent())!.trim();
    await firstProgram.click();
    await expect(page.getByRole('heading', { level: 1, name: programName })).toBeVisible();

    await page.getByRole('link', { name: 'Request a studio class' }).click();
    await expect(page).toHaveURL(/\/contact\?format=studio/);
    await expect(page.getByRole('radio', { name: /In the studio/ })).toBeChecked();
    await expect(page.getByLabel(/Program you’re interested in/)).toHaveValue(programName);

    const phone = uniquePhone();
    await fillEnquiry(page, { name: 'Studio Journey', phone });
    await submit(page);
    await expectSuccess(page);

    const db = createClient({ url: `file:${DB.replace(/\\/g, '/')}` });
    const doc = (await db.execute({ sql: 'SELECT * FROM enquiries WHERE phone = ?', args: [`+91${phone}`] })).rows[0];
    db.close();
    expect(doc).toMatchObject({ name: 'Studio Journey', format: 'studio', program: programName, intent: 'trial', status: 'new', source: '/contact' });
  });

  test('online student: home → online → format → enquiry', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Explore online classes' }).first().click();
    await expect(page.getByRole('heading', { level: 1, name: /Practise online/ })).toBeVisible();
    for (const f of ['Live group class', 'Live one-to-one', 'Recorded on demand']) {
      await expect(page.getByRole('heading', { level: 3, name: f })).toBeVisible();
    }
    await page.getByRole('link', { name: 'Ask about live one-to-one' }).click();
    await expect(page.getByRole('radio', { name: /^Online/ })).toBeChecked();
    await expect(page.getByRole('radio', { name: 'Live one-to-one' })).toBeChecked();
    await fillEnquiry(page, { name: 'Online Journey' });
    await submit(page);
    await expectSuccess(page);
  });

  test('beginner: pathways → filtered programs → trial request', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /Classes for this stage: Starting out/ }).click();
    await expect(page).toHaveURL(/\/programs\?level=beginner/);
    await expect(page.getByRole('button', { name: 'Beginner' })).toHaveAttribute('aria-pressed', 'true');
    const rows = page.locator('article');
    await expect(rows.first()).toBeVisible();
    for (const text of await rows.allTextContents()) expect(text).toContain('Beginner');
  });

  test('experienced practitioner: programs → level filter → schedule', async ({ page }) => {
    await page.goto('/programs');
    await page.getByRole('button', { name: 'Experienced' }).click();
    await expect(page).toHaveURL(/level=experienced/);
    await expect(page.getByText(/match your choices/)).toBeVisible();
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Schedule & Pricing' }).click();
    await expect(page.getByRole('heading', { level: 1, name: /Schedule/ })).toBeVisible();
    // Production has no sample timetable: the honest pending state must be shown instead of invented times.
    await expect(page.getByText(/timetable is being finalised/i)).toBeVisible();
  });

  test('general contact: header CTA → form → success', async ({ page }) => {
    await page.goto('/our-story');
    await page.getByRole('banner').getByRole('link', { name: 'Book a class' }).click();
    await expect(page).toHaveURL(/\/contact\?intent=trial/);
    await fillEnquiry(page, { format: 'studio', name: 'General Contact', message: 'I have a knee injury. Is that ok?' });
    await submit(page);
    await expectSuccess(page);
  });
});
