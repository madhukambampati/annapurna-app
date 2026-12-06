import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

test('records a Cloud failover scenario and preserves it through offline reloads', async ({ page, context }) => {
  await page.goto('/career-paths/cloud');
  await page.getByRole('button', { name: 'Select this path' }).click();
  await page.getByRole('checkbox', { name: 'Fail one zone' }).check();
  await page.getByRole('button', { name: 'Run scenario' }).click();
  await expect(page.getByRole('status')).toContainText('40 dropped');
  await page.getByRole('checkbox', { name: /Provision 120/ }).check();
  await page.getByRole('button', { name: 'Run scenario' }).click();
  await expect(page.getByRole('status')).toContainText('0 dropped');
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
  await page.goto('/my-learning');
  await expect(page.getByText('Completed workplace lab')).toBeVisible();
  await page.getByRole('button', { name: 'Download offline lessons' }).click();
  await expect(page.getByText(/Offline download ready/)).toBeVisible({ timeout: 30_000 });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.goto('/en/rag');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.goto('/my-learning');
  await expect(page.getByText('Completed workplace lab')).toBeVisible();
  await context.setOffline(false);
  await page.getByRole('button', { name: 'Remove offline download' }).click();
  await expect(page.getByText(/Offline download removed/)).toBeVisible();
  await expect(page.getByText('Completed workplace lab')).toBeVisible();
});

test('the mock terminal uses the current cluster and rejects unknown commands', async ({ page }) => {
  await page.goto('/troubleshooting/kubernetes-node-outage');
  const run = page.getByRole('button', { name: 'Run command' });
  const output = page.getByRole('status', { name: 'Simulated command output' });
  await run.click();
  await expect(output).toContainText(/n2\s+Ready/);
  await page.getByRole('button', { name: 'Fail node n2' }).click();
  for (let step = 0; step < 5; step++) await page.getByRole('button', { name: 'Advance 10 seconds' }).click();
  await run.click();
  await expect(output).toContainText(/n2\s+NotReady/);
  await page.getByRole('textbox', { name: 'Simulated command' }).fill('kubectl get events');
  await run.click();
  await expect(output).toContainText('nodeNotReady');
  await page.getByRole('textbox', { name: 'Simulated command' }).fill('unsupported');
  await run.click();
  await expect(output).toContainText('Unsupported command');
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
});
