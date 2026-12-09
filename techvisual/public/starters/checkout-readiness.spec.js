// With the TechVisual build running, copy this file into a Playwright project.
// Set TECHVISUAL_ORIGIN to your local TechVisual origin, then run:
// npx playwright test checkout-readiness.spec.js
import { expect, test } from '@playwright/test';

const origin = process.env.TECHVISUAL_ORIGIN || 'http://localhost:4173';

for (const latency of ['fast', 'slow']) {
  test(`waits for the correct quote with ${latency} rendering`, async ({ page }) => {
    await page.goto(new URL('/projects/checkout-browser-automation', origin).href);
    await page.getByLabel('Quote timing').selectOption(latency);
    await page.getByRole('button', { name: 'Request two-item quote' }).click();
    const status = page.getByRole('status', { name: 'Quote status' });
    // A retrying assertion observes the application result. Do not add a fixed sleep.
    // This generous test-runner timeout includes browser overhead. The lab's
    // simulated 900 ms service budget is a separate product criterion.
    await expect(status).toHaveText('300 cents', { timeout: 3000 });
  });
}

test('waits for a wrong quote to render instead of treating it as pending', async ({ page }) => {
  await page.goto(new URL('/projects/checkout-browser-automation', origin).href);
  await page.getByRole('checkbox', { name: 'Seed a wrong total' }).check();
  await page.getByRole('button', { name: 'Request two-item quote' }).click();
  const status = page.getByRole('status', { name: 'Quote status' });
  await expect(status).toHaveText('150 cents', { timeout: 3000 });
  expect(await status.textContent()).not.toBe('300 cents');
});
