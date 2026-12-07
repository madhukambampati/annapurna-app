import { expect, test } from '@playwright/test';

// QA TV-022: an in-app link opened while offline used to do nothing visible.
test('in-app navigation while offline shows an error with a retry', async ({ page, context }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await context.setOffline(true);
  await page.evaluate(() => {
    window.history.pushState({}, '', '/labs');
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
  await expect(page.getByTestId('load-error')).toBeVisible();
  await expect(page.getByTestId('load-error')).toContainText('offline');
  await expect(page.getByTestId('load-retry')).toBeVisible();
  await context.setOffline(false);
});
