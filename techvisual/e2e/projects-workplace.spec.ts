import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

test('project checklist is saved locally', async ({ page }) => {
  await page.goto('/projects');
  await page.getByTestId('project-card-rag-assistant').getByRole('link').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Documentation assistant with RAG and evaluation');
  await page.getByTestId('project-steps').locator('[data-item="data"]').check();
  await expect(page.getByTestId('project-steps')).toContainText('1 of 7 done');
  await expectNoA11yViolations(page);
  await expectNoHorizontalOverflow(page);
  await page.reload();
  await expect(page.getByTestId('project-steps').locator('[data-item="data"]')).toBeChecked();
});

test('workplace ticket: criteria and reference approach', async ({ page }) => {
  await page.goto('/workplace');
  await page.getByTestId('ticket-card-oncall-disk-alert').getByRole('link').click();
  await expect(page.getByTestId('ticket')).toContainText('OPS-1187');
  await page.getByTestId('ticket-criteria').locator('[data-item="safe"]').check();
  await expect(page.getByTestId('ticket-criteria')).toContainText('1 of 5 done');
  await page.getByTestId('show-reference').click();
  await expect(page.getByTestId('ticket-reference')).toContainText('truncate');
  await expectNoA11yViolations(page);
  await expectNoHorizontalOverflow(page);
});
