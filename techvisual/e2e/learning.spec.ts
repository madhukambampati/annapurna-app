import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

test('learners can find and complete the QA release workflow locally', async ({ page }) => {
  const offsite: string[] = [];
  page.on('request', (request) => {
    if (/^https?:/.test(request.url()) && !request.url().startsWith('http://localhost:4173/')) offsite.push(request.url());
  });
  await page.goto('/en');
  await page.getByRole('searchbox').fill('checkout regression');
  await expect(page.getByRole('link', { name: 'Checkout total regression' })).toBeVisible();
  await page.getByRole('link', { name: 'Explore career paths' }).click();
  await page.getByRole('link', { name: 'QA Automation / SDET' }).click();
  await page.getByRole('button', { name: 'Select this path' }).click();
  await page.getByRole('link', { name: 'Checkout total regression' }).click();
  await page.getByText('Inspect the simulated test log').click();
  await expect(page.getByText(/expected 500 cents and got 350/)).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
  await page.getByRole('radio', { name: 'The database is unavailable.' }).check();
  await page.getByRole('button', { name: 'Check diagnosis' }).click();
  await expect(page.getByRole('status')).toContainText('does not support');
  await page.getByRole('radio', { name: /Pricing adds/ }).check();
  await page.getByRole('button', { name: 'Check diagnosis' }).click();
  await page.getByRole('radio', { name: /Remove the subtotal/ }).check();
  await page.getByRole('button', { name: 'Run verification suite' }).click();
  await expect(page.getByText(/subtotal coverage required/)).toBeVisible();
  await page.getByRole('radio', { name: /Calculate each line/ }).check();
  await page.getByRole('button', { name: 'Run verification suite' }).click();
  await expect(page.getByText(/Release validated/)).toBeVisible();
  await page.goto('/my-learning');
  await expect(page.getByText('Completed investigation')).toBeVisible();
  await expect(page.getByRole('link', { name: 'QA Automation / SDET' })).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
  const backup = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export progress' }).click();
  const path = await (await backup).path();
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Reset progress' }).click();
  await expect(page.getByText('Learning progress deleted.')).toBeVisible();
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByLabel('Restore progress from a backup').setInputFiles(path);
  await expect(page.getByText('Backup restored.')).toBeVisible();
  await expect(page.getByText('Completed investigation')).toBeVisible();
  expect(offsite).toEqual([]);
});

test('the checkout project runs user-authored tests against both candidates', async ({ page, request }) => {
  await page.goto('/projects/checkout-api-contract');
  const run = page.getByRole('button', { name: 'Run cases' });
  await expect(run).toBeDisabled();
  async function addCase(quantity: string, expected: string) {
    await page.getByLabel('Unit price in cents').fill('150');
    await page.getByLabel('Quantity', { exact: true }).fill(quantity);
    await page.getByLabel('Expected subtotal in cents').fill(expected);
    await page.getByRole('button', { name: 'Add case' }).click();
  }
  await addCase('1', '150');
  await run.click();
  await expect(page.getByText(/Project validation is incomplete/)).toBeVisible();
  await addCase('2', '300');
  await run.click();
  await expect(page.getByText(/Project validation passed/)).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
  const starter = await request.get('/starters/checkout-contract.test.mjs');
  expect(await starter.text()).toContain("from 'node:test'");
  await page.goto('/my-learning');
  await expect(page.getByText('Completed project')).toBeVisible();
});
