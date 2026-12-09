/*
 * With a local Playwright installation, put this file in the project's test
 * directory. Set TECHVISUAL_ORIGIN to the origin serving your TechVisual
 * checkout, then run npx playwright test checkout-browser.spec.js.
 * The app is a synthetic fixture. No live shop or credentials are involved.
 */
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const origin = process.env.TECHVISUAL_ORIGIN || 'http://localhost:4173';
  await page.goto(new URL('/projects/checkout-browser-automation', origin).href);
  await page.getByLabel('Checkout candidate').selectOption('fixed');
});

test('changing cart quantity updates the subtotal', async ({ page }) => {
  await page.getByRole('button', { name: 'Add one item' }).click();
  await expect(page.getByRole('status', { name: 'Displayed subtotal' })).toHaveText('300 cents');
});

test('a new test starts with a fresh single-item cart', async ({ page }) => {
  await expect(page.getByRole('status', { name: 'Displayed subtotal' })).toHaveText('150 cents');
});
