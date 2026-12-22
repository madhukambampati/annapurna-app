import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

test('a keyboard user can fix and submit the ticket form', async ({ page }) => {
  await page.goto('/labs/responsive-checkout');
  await page.getByLabel('Use a labelled form').check();
  await page.getByLabel('Narrow preview').check();
  await page.getByLabel('CSS layout').selectOption('grid');
  await page.getByText('Check fit', { exact:true }).click();
  const quantity = page.getByLabel('Tickets at $4');
  await quantity.fill('3');
  await quantity.press('Enter');
  await expect(page.getByText(/No handler ran/)).toBeVisible();
  await page.getByLabel('Connect submit listener').check();
  await quantity.press('Enter');
  await expect(page.getByText('Bill · $12')).toBeVisible();
  await expect(page.getByText('Lab tasks complete')).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
});

test('checkout API rejects bad writes and survives process restart', async ({ page }) => {
  await page.goto('/labs/rest-orders');
  const send = page.getByText('Send request', { exact: true });
  await page.getByLabel('Require sign-in and check role').check();
  await page.getByLabel('Validate quantity').check();
  await send.click();
  await page.getByRole('combobox', { name: 'Identity', exact: true }).selectOption('reader');
  await send.click();
  await page.getByRole('combobox', { name: 'Identity', exact: true }).selectOption('clerk');
  await send.click();
  await page.getByLabel('Quantity', { exact:true }).fill('2');
  await page.getByLabel('Storage connected').uncheck();
  await send.click();
  await expect(page.locator('.bench pre')).toContainText(/503[\s\S]*400[\s\S]*403[\s\S]*401/);
  await page.getByLabel('Storage connected').check();
  await send.click();
  await page.getByText('Restart service', { exact: true }).click();
  await page.getByRole('combobox', { name: 'Request', exact: true }).selectOption('GET');
  await send.click();
  await expect(page.locator('.bench pre')).toContainText('200 {"id":1,"quantity":"2"}');
  await expect(page.getByText('Lab tasks complete')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Lab tasks complete')).toBeVisible();
  await page.getByTestId('lab-start-over').click();
  await page.getByTestId('lab-start-over-confirm').click();
  await expect(page.getByText(/0 of 4 checks complete/)).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

test('an analyst can clean, join, aggregate and verify a chart', async ({ page }) => {
  await page.goto('/labs/sales-analysis');
  await page.getByLabel('Deduplicate by order ID').check();
  await page.getByLabel('Exclude unknown amounts').check();
  await page.getByText('Load revenue example').click();
  await page.getByText('Run query', { exact:true }).click();
  await page.getByRole('combobox', { name: 'Dashboard', exact: true }).selectOption('bar');
  await expect(page.getByText('East · 60')).toBeVisible();
  const share = page.getByLabel(/East share/);
  await share.fill('90');
  await page.getByText('Check share').click();
  await expect(page.getByText(/Divide East revenue/)).toBeVisible();
  await share.fill('60');
  await page.getByText('Check share').click();
  await expect(page.getByText('Lab tasks complete')).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
});

test('trace a latency spike and check recovery', async ({ page }) => {
  await page.goto('/labs/request-dashboard');
  const service = page.getByRole('combobox', { name: 'Service', exact: true });
  await service.selectOption('slow');
  await page.getByRole('combobox', { name: 'Panel', exact: true }).selectOption('latency');
  await page.getByText('Sample panel').click();
  await page.getByRole('button', { name:/Database · 620/ }).click();
  await service.selectOption('healthy');
  await page.getByText('Sample panel').click();
  await expect(page.getByText('Lab tasks complete')).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
});

for (const [path, lab, runs] of [
  ['aws', 'aws-s3-access', [[1,0,0],[1,2,0],[1,2,1]]],
  ['azure', 'azure-blob-access', [[1,0,0],[1,1,1],[1,1,2]]],
  ['etl-testing', 'etl-reconciliation', [[0,0,0],[1,1,0],[1,1,1]]],
] as const) {
  test(path + ' guides from a career milestone into its own lab', async ({ page }) => {
    await page.goto('/career-paths/' + path);
    await expect(page.getByTestId('path-coverage')).toContainText(/skills with material here/);
    const guide = page.getByTestId('guided-roadmap');
    const link = guide.locator('a[href="/labs/' + lab + '"]').first();
    // The map opens the numbered step that holds this lab.
    const step = await guide.locator('[data-step]').filter({ has: page.locator('a[href="/labs/' + lab + '"]') }).first().getAttribute('data-step');
    const order = await guide.locator('[data-step]').evaluateAll(steps => steps.map(s => s.getAttribute('data-step')));
    await guide.locator('.milestone-map button').nth(order.indexOf(step)).click();
    await link.click();
    for (const values of runs) {
      for (const [i,v] of values.entries()) await page.locator('.bench select').nth(i).selectOption(String(v));
      await page.getByText('Run example', {exact:true}).click();
    }
    await expect(page.getByText('Lab tasks complete')).toBeVisible();
    await expectNoHorizontalOverflow(page);
    await expectNoA11yViolations(page);
  });
}

// These are actions a learner can take, independent of the simulation's scoring logic.
for (const [lab, sequence] of Object.entries({
  selenium: [[1,1,0], [1,1,1], [1,1,2]],
  cypress: [[1,0,0], [1,1,1], [1,1,2]],
  jenkins: [[1,0,0], [1,0,1], [1,1,1]],
  spark: [[1,0,0], [1,0,2], [1,1,2]],
  'power-bi': [[1,0,1], [1,1,1], [2,1,1]],
  'test-pyramid': [[1,1,0], [1,1,2]],
  'role-review': [[0,2,1], [1,2,1]],
  'private-network': [[1,1,1], [1,1,2]],
  'blameless-review': [[1,1,0], [1,1,1]],
  'map-refunds': [[1,0], [1,1]],
  'api-roles': [[1,1,0], [1,1,1]],
  'service-boundaries': [[1,0,0], [1,1,1]],
  'managed-recovery': [[2,0], [2,1]],
  'parallel-runs': [[1,0,0], [1,1,1]],
  'detail-route': [[1,0,0], [1,1,0], [1,0,1]],
  'mobile-release': [[1,0,0], [1,1,1]],
  'vpn-monitor': [[0,1,0], [0,0,1]],
  'gradient-loop': [[1],[2],[2],[2],[2]],
  'pipeline-replay': [[0,1,0], [1,1,1]],
  'prompt-contract': [[1,1,1], [2,1,1]],
})) {
  test(lab + ' checks recovery and explains the concept', async ({ page }) => {
    await page.goto('/labs/' + lab);
    const newTool = ['selenium', 'cypress', 'jenkins', 'spark', 'power-bi'].includes(lab);
    if (newTool) {
      await page.getByText('Run example', { exact: true }).click();
      await expect(page.locator('.bench')).toContainText('0 of 3 checks complete');
    }
    for (const values of sequence) {
      for (const [i,value] of values.entries()) await page.locator('.bench select').nth(i).selectOption({ value: String(value) });
      await page.getByText('Run example', { exact: true }).click();
    }
    await expect(page.getByText('Lab tasks complete')).toBeVisible();
    if (newTool) {
      await expect(page.locator('.bench-results .run-view')).toBeVisible();
      await page.reload();
      await expect(page.locator('.bench')).toContainText('3 of 3 checks complete');
      await page.getByTestId('sim-reset').click();
      await expect(page.locator('.bench')).toContainText('3 of 3 checks complete');
      await expect(page.locator('a[href="/assessments/' + lab + '"]')).toContainText('15 questions');
    }
    await page.locator('.bench-concept button').first().click();
    await expect(page.getByTestId('workshop-answer')).toBeVisible();
    if (newTool) {
      await page.getByTestId('lab-start-over').click();
      await page.getByTestId('lab-start-over-confirm').click();
      await expect(page.locator('.bench')).toContainText('0 of 3 checks complete');
    }
    await expectNoHorizontalOverflow(page);
    await expectNoA11yViolations(page);
  });
}

test('a learner can compare Selenium runs without overwriting controls or checks', async ({ page }) => {
  await page.goto('/labs/selenium');
  const run = page.getByRole('button', { name: 'Run example' });
  const outcome = page.locator('.bench-results');
  await run.click();
  await expect(outcome).toContainText('Timeout. No match');
  const locator = page.getByRole('combobox', { name: 'Locator' });
  await locator.selectOption('1');
  await page.getByRole('combobox', { name: 'Wait for' }).selectOption('1');
  await run.click();
  await expect(outcome).toContainText('Clicked once');
  await page.getByRole('button', { name: 'Compare with run 1' }).click();
  await expect(outcome).toContainText('Timeout. No match');
  await expect(outcome).toContainText('.pay-old');
  await expect(locator).toHaveValue('1');
  await page.getByRole('button', { name: 'Return to run 2' }).click();
  await expect(outcome).toContainText('receipt 17 confirmed');
  await expect(page.locator('.bench')).toContainText('1 of 3 checks complete');
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
});
