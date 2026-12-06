import { expect, test } from '@playwright/test';
import { expectNoA11yViolations } from './helpers';

test('practice a browser workflow and record the QA assessment', async ({ page }) => {
  await page.goto('/projects/checkout-browser-automation');
  const subtotal = page.getByRole('status', { name: 'Displayed subtotal' });
  await page.getByRole('button', { name: 'Add one item' }).click();
  await expect(subtotal).toHaveText('150 cents');
  await page.getByLabel('Checkout candidate').selectOption('fixed');
  await page.getByRole('button', { name: 'Add one item' }).click();
  await expect(subtotal).toHaveText('300 cents');
  await page.getByRole('checkbox', { name: /Assert 300 cents/ }).check();
  await page.getByRole('checkbox', { name: /Assert 150 cents/ }).check();
  await page.getByRole('button', { name: 'Run selected checks' }).click();
  await expect(page.getByText(/Practice recorded/)).toBeVisible();
  await expectNoA11yViolations(page);
  await page.goto('/assessments/checkout-release');
  await page.getByRole('radio', { name: /Candidate identifier/ }).check();
  await page.getByRole('radio', { name: /Start in a fresh/ }).check();
  await page.getByRole('radio', { name: /Require the one-unit/ }).check();
  await page.getByRole('button', { name: 'Check assessment' }).click();
  await expect(page.getByRole('status')).toHaveText('3 of 3 evidence decisions correct');
  await expectNoA11yViolations(page);
  await page.goto('/my-learning');
  await expect(page.getByText(/QA workplace assessment complete/)).toBeVisible();
});
