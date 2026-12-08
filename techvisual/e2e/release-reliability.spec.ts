import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

test('diagnoses mixed CI outcomes and verifies that the repair finds real pricing defects', async ({ page }) => {
  await page.goto('/troubleshooting/flaky-checkout-test');
  await page.getByRole('button', { name: 'Replay the failed test' }).click();
  const baseline = page.getByRole('table', { name: 'One-time assertion on the correct candidate' });
  await expect(baseline.getByText('Passed', { exact: true })).toHaveCount(3);
  await expect(baseline.getByText('Read too early', { exact: true })).toHaveCount(3);

  await page.getByRole('radio', { name: /permanently unavailable/ }).check();
  await page.getByRole('button', { name: 'Check diagnosis' }).click();
  await expect(page.getByRole('button', { name: 'Verify readiness and subtotal' })).toHaveCount(0);

  await page.getByRole('radio', { name: /before it is ready/ }).check();
  await page.getByRole('button', { name: 'Check diagnosis' }).click();
  await page.getByRole('button', { name: 'Verify readiness and subtotal' }).click();
  const fixed = page.getByRole('table', { name: 'Correct candidate', exact: true });
  const seeded = page.getByRole('table', { name: 'Seeded pricing defect' });
  await expect(fixed.getByText('Passed', { exact: true })).toHaveCount(6);
  await expect(seeded.getByText('Incorrect subtotal', { exact: true })).toHaveCount(6);

  const status = page.getByRole('status', { name: 'Quote status' });
  await page.getByLabel('Quote timing').selectOption('slow');
  await page.getByRole('button', { name: 'Request two-item quote' }).click();
  await expect(status).toHaveText('300 cents');
  await page.getByRole('checkbox', { name: 'Seed a wrong total' }).check();
  await page.getByRole('button', { name: 'Request two-item quote' }).click();
  await expect(status).toHaveText('150 cents');
  await expectNoA11yViolations(page);
  await expectNoHorizontalOverflow(page);

  await page.goto('/my-learning');
  await expect(page.getByText('Completed troubleshooting')).toBeVisible();
});

test('holds a candidate past the readiness budget and exports evidence after a verified release', async ({ page }) => {
  const writes: string[] = [];
  page.on('request', (request) => {
    if (request.method() !== 'GET') writes.push(request.url());
  });
  await page.goto('/projects/qa-release-evidence');
  await page.getByRole('checkbox', { name: 'Narrow viewport' }).check();
  await page.getByRole('checkbox', { name: 'Busy CI runner' }).check();
  await page.getByRole('radio', { name: 'Wait for readiness and check the subtotal' }).check();
  await page.getByRole('checkbox', { name: 'Include the two-item regression case' }).check();
  await page.getByRole('checkbox', { name: 'Exceed the readiness budget in CI' }).check();

  const run = page.getByRole('button', { name: 'Run the release matrix' });
  const submit = page.getByRole('button', { name: 'Check release decision' });
  const save = page.getByRole('button', { name: 'Download Markdown evidence' });
  await run.click();
  await page.getByRole('radio', { name: /Hold both candidates/ }).check();
  await submit.click();
  await expect(page.getByRole('status')).toContainText('Holding is the right decision');
  await expect(save).toHaveCount(0);

  await page.getByRole('checkbox', { name: 'Exceed the readiness budget in CI' }).uncheck();
  await expect(submit).toHaveCount(0);
  await run.click();
  await page.getByRole('radio', { name: /Recommend the corrected candidate/ }).check();
  await submit.click();
  await expect(page.getByRole('status')).toContainText('Release evidence accepted');
  await page.getByText('Inspect each simulated test run').click();
  const recorded = page.waitForEvent('download');
  await save.click();
  const download = await recorded;
  expect(download.suggestedFilename()).toBe('techvisual-checkout-release-evidence.md');
  const evidence = await readFile(await download.path(), 'utf8');
  expect(evidence).toContain('TechVisual simulation');
  expect(evidence).toContain('| Corrected candidate');
  expect(evidence).toContain('| 300 | 150 | Incorrect subtotal |');
  await expectNoA11yViolations(page);
  await expectNoHorizontalOverflow(page);
  expect(writes).toEqual([]);

  await page.goto('/my-learning');
  await expect(page.getByText('Completed project')).toBeVisible();
});
