import { test, expect } from '@playwright/test';

test('mobile menu: open, trap focus, Escape closes and returns focus @mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Open menu' });
  await toggle.click();
  const dialog = page.getByRole('dialog', { name: 'Menu' });
  await expect(dialog).toBeVisible();
  await expect(page.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true');
  await expect(dialog.getByRole('link', { name: 'Home' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused();
});

test('mobile menu navigates and closes @mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.getByRole('dialog', { name: 'Menu' }).getByRole('link', { name: 'Online' }).click();
  await expect(page).toHaveURL(/\/online$/);
  await expect(page.getByRole('dialog', { name: 'Menu' })).toBeHidden();
});

test('desktop nav marks the active page and skip link works', async ({ page }) => {
  await page.goto('/locations');
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Locations' })).toHaveClass(/active/);
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await skip.press('Enter');
  await expect(page).toHaveURL(/#main$/);
});

test('every internal link resolves to a real page', async ({ page, request }) => {
  await page.goto('/');
  const hrefs = new Set<string>();
  for (const route of ['/', '/programs', '/studio', '/online', '/faq']) {
    await page.goto(route);
    for (const h of await page.locator('a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!))) hrefs.add(h.split('#')[0]);
  }
  for (const href of hrefs) {
    await page.goto(href);
    await expect(page.locator('main h1').first(), href).toBeVisible();
    await expect(page.getByRole('heading', { name: /wandered off/ }), `${href} is a 404`).toHaveCount(0);
  }
  expect(hrefs.size).toBeGreaterThan(10);
  void request;
});
