import { test, expect } from '@playwright/test';
import { fillEnquiry, submit, uniquePhone } from './helpers';

test.describe('enquiry failure handling', () => {
  test('empty submit lists every required field and focuses the summary', async ({ page }) => {
    await page.goto('/contact');
    await page.locator('#enquire form').getByRole('button', { name: /Send/ }).click();
    const alert = page.getByRole('alert');
    await expect(alert).toBeFocused();
    await expect(alert.getByRole('listitem')).toHaveCount(4);
    await alert.getByRole('link', { name: /Name:/ }).click();
    await expect(page.getByLabel(/Your name/)).toBeFocused();
  });

  test('invalid phone and email show inline errors on blur', async ({ page }) => {
    await page.goto('/contact');
    await page.getByLabel(/^Phone/).fill('12ab');
    await page.getByLabel(/^Phone/).blur();
    await expect(page.getByText(/Please enter a valid phone number/)).toBeVisible();
    await page.getByLabel(/Email/).fill('nope@');
    await page.getByLabel(/Email/).blur();
    await expect(page.getByText(/Please enter a valid email address/)).toBeVisible();
  });

  test('online requires an online format', async ({ page }) => {
    await page.goto('/contact');
    await fillEnquiry(page, { format: 'online' });
    await page.locator('#enquire form').getByRole('button', { name: /Send/ }).click();
    await expect(page.getByRole('alert')).toContainText('Online format');
  });

  test('server unavailable (503) keeps the data and explains', async ({ page }) => {
    await page.route('**/api/enquiries', (r) => r.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: 'Our enquiry system is temporarily unavailable. Please try again shortly.' }) }));
    await page.goto('/contact');
    await fillEnquiry(page, { format: 'studio', name: 'Outage Test' });
    await submit(page);
    await expect(page.getByRole('alert')).toContainText('Your request was not sent');
    await expect(page.getByRole('alert')).toContainText('temporarily unavailable');
    await expect(page.getByLabel(/Your name/)).toHaveValue('Outage Test');
  });

  test('network failure is reported and the form can be retried', async ({ page }) => {
    await page.route('**/api/enquiries', (r) => r.abort('internetdisconnected'));
    await page.goto('/contact');
    await fillEnquiry(page, { format: 'studio', name: 'Offline Test' });
    await submit(page);
    await expect(page.getByRole('alert')).toContainText('could not reach our server');
    await expect(page.locator('#enquire form').getByRole('button', { name: /Send/ })).toBeEnabled();
  });

  test('rate limit message is shown', async ({ page }) => {
    await page.route('**/api/enquiries', (r) => r.fulfill({ status: 429, contentType: 'application/json', body: JSON.stringify({ error: 'Too many requests. Please wait a few minutes and try again, or contact us directly.' }) }));
    await page.goto('/contact');
    await fillEnquiry(page, { format: 'studio' });
    await submit(page);
    await expect(page.getByRole('alert')).toContainText('Too many requests');
  });

  test('duplicate submission is recognised (real backend)', async ({ page }) => {
    const phone = uniquePhone();
    for (let i = 0; i < 2; i++) {
      await page.goto('/contact');
      await fillEnquiry(page, { format: 'studio', name: 'Duplicate Test', phone });
      await submit(page);
      await expect(page.getByRole('heading', { name: /Thank you/ })).toBeVisible();
    }
    await expect(page.getByText(/We already have your request/)).toBeVisible();
  });

  test('script payload is rendered as text, never executed', async ({ page }) => {
    let dialog = false;
    page.on('dialog', async (d) => {
      dialog = true;
      await d.dismiss();
    });
    await page.goto('/contact');
    await fillEnquiry(page, { format: 'studio', name: '<img src=x onerror=alert(1)>' });
    await submit(page);
    await expect(page.getByRole('heading', { name: /Thank you, <img/ })).toBeVisible();
    expect(dialog).toBe(false);
  });

  test('unknown program slug shows the 404 page', async ({ page }) => {
    await page.goto('/programs/does-not-exist');
    await expect(page.getByRole('heading', { level: 1, name: /wandered off/ })).toBeVisible();
  });
});
