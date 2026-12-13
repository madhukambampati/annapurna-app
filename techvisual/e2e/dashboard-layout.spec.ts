import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow } from './helpers';

test('dashboard fits on first load and keeps its accessible meter when the panel changes', async ({ page }) => {
  await page.goto('/labs/request-dashboard');
  const meter = page.getByRole('meter', { name: 'Panel value' });
  await expect(meter).toHaveJSProperty('value', 1);
  await expect(meter).toHaveJSProperty('max', 2);
  await expectNoHorizontalOverflow(page);

  const service = page.getByRole('combobox', { name: 'Service' });
  const panel = page.getByRole('combobox', { name: 'Panel' });
  await service.selectOption('slow');
  await panel.selectOption('latency');
  await expect(meter).toHaveJSProperty('value', 680);
  await expect(meter).toHaveJSProperty('max', 800);
  await expectNoHorizontalOverflow(page);

  await service.selectOption('errors');
  await panel.selectOption('errors');
  await expect(meter).toHaveJSProperty('value', 20);
  await expect(meter).toHaveJSProperty('max', 100);
  await expectNoHorizontalOverflow(page);
});

test('sales chart keeps both region meters accessible without widening the page', async ({ page }) => {
  await page.goto('/labs/sales-analysis');
  await page.getByRole('button', { name: 'Run query' }).click();
  await page.getByRole('combobox', { name: 'Dashboard' }).selectOption('bar');
  await expect(page.getByRole('meter', { name: 'East' })).toHaveJSProperty('value', 3);
  await expect(page.getByRole('meter', { name: 'West' })).toHaveJSProperty('value', 2);
  await expectNoHorizontalOverflow(page);
});
