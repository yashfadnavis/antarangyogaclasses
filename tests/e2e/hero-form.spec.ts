import { test, expect } from '@playwright/test';
import { createClient } from '@libsql/client';
import { HUMAN_PAUSE_MS, uniquePhone } from './helpers';

const DB = process.env.E2E_DB!;

test.describe('home hero enquiry form', () => {
  test('requires name, mobile, place and consent; email is optional', async ({ page }) => {
    await page.goto('/');
    const form = page.getByRole('form', { name: 'Request a class' });
    await expect(form).toBeVisible();
    await form.getByRole('button', { name: 'Request a class' }).click();
    await expect(form.getByText('Please tell us your name.')).toBeVisible();
    await expect(form.getByText('Please enter your phone number.')).toBeVisible();
    await expect(form.getByText('Please choose Studio or Online.')).toBeVisible();
    await expect(form.getByText('Please agree so we can contact you.')).toBeVisible();
    await expect(form.getByText(/valid email/)).toHaveCount(0);
    await expect(form.getByLabel(/Your name/)).toBeFocused();

    await form.getByLabel(/Mobile number/).fill('123');
    await form.getByLabel(/Email/).fill('not-an-email');
    await form.getByRole('button', { name: 'Request a class' }).click();
    await expect(form.getByText(/valid phone number/)).toBeVisible();
    await expect(form.getByText(/valid email/)).toBeVisible();
  });

  test('sends a request with mobile only (no email) and stores it', async ({ page }) => {
    await page.goto('/');
    const form = page.getByRole('form', { name: 'Request a class' });
    const phone = uniquePhone();
    await form.getByLabel(/Your name/).fill('Hero Visitor');
    await form.getByLabel(/Mobile number/).fill(phone);
    await form.getByRole('radio', { name: 'Online' }).check();
    await form.getByRole('checkbox', { name: /I agree/ }).check();
    await page.waitForTimeout(HUMAN_PAUSE_MS);
    await form.getByRole('button', { name: 'Request a class' }).click();

    await expect(page.getByRole('heading', { name: 'Thank you, Hero.' })).toBeFocused();
    await expect(page.getByText(`+91${phone}`).or(page.getByText(phone))).toBeVisible();

    const db = createClient({ url: `file:${DB.replace(/\\/g, '/')}` });
    const row = (await db.execute({ sql: 'SELECT * FROM enquiries WHERE phone = ?', args: [`+91${phone}`] })).rows[0];
    db.close();
    expect(row).toMatchObject({ name: 'Hero Visitor', email: null, format: 'online', online_format: 'not-sure', intent: 'trial', source: '/ (home hero)' });
  });
});
