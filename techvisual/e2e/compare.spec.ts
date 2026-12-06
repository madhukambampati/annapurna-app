import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

test('comparison index and a comparison page', async ({ page }) => {
  await page.goto('/compare');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Technology comparisons');
  await page.getByTestId('compare-card-tcp-vs-udp').getByRole('link').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('TCP vs UDP');
  await expect(page.getByTestId('comparison-table').getByRole('row')).toHaveCount(7);
  await expectNoA11yViolations(page);
  await expectNoHorizontalOverflow(page);
});

test('comparisons are searchable', async ({ page }) => {
  await page.goto('/search?q=rabbitmq');
  await expect(page.getByRole('link', { name: 'Kafka vs RabbitMQ' })).toBeVisible();
});
