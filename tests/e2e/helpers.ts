import { expect, type Page } from '@playwright/test';

/** Unique Indian mobile per test so the server's duplicate guard never interferes. */
export const uniquePhone = () => `9${String(Date.now()).slice(-6)}${Math.floor(Math.random() * 900 + 100)}`;

/** The form rejects submissions made faster than a human could (time-trap). */
export const HUMAN_PAUSE_MS = 2700;

export async function fillEnquiry(page: Page, o: { name?: string; phone?: string; format?: 'studio' | 'online'; online?: RegExp; message?: string } = {}) {
  const form = page.locator('#enquire form');
  if (o.format) await form.getByRole('radio', { name: o.format === 'studio' ? /In the studio/ : /^Online/ }).check();
  if (o.online) await form.getByRole('radio', { name: o.online }).check();
  await form.getByLabel(/Your name/).fill(o.name ?? 'Test Student');
  await form.getByLabel(/^Phone/).fill(o.phone ?? uniquePhone());
  if (o.message) await form.getByLabel(/Anything we should know/).fill(o.message);
  await form.getByRole('checkbox', { name: /I agree/ }).check();
  return form;
}

export async function submit(page: Page) {
  await page.waitForTimeout(HUMAN_PAUSE_MS);
  await page.locator('#enquire form').getByRole('button', { name: /Send (trial )?request/ }).click();
}

export async function expectSuccess(page: Page) {
  await expect(page.getByRole('heading', { name: /Thank you/ })).toBeVisible();
  await expect(page.getByText(/Your place is confirmed only when we reply/)).toBeVisible();
}
