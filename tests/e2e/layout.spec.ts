import { test, expect } from '@playwright/test';
import { ROUTES, WIDTHS } from './routes';

test.describe('responsive layout', () => {
  for (const route of ROUTES) {
    test(`no horizontal overflow on ${route} at ${WIDTHS.length} widths`, async ({ page }) => {
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
        await page.goto(route);
        await expect(page.locator('main h1').first()).toBeVisible();
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow, `${route} @ ${width}px overflows by ${overflow}px`).toBeLessThanOrEqual(0);
      }
    });
  }

  test('no console errors on any route', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && !/404 \(Not Found\)/.test(m.text()) && errors.push(m.text()));
    for (const route of ROUTES) await page.goto(route, { waitUntil: 'networkidle' });
    expect(errors).toEqual([]);
  });
});
