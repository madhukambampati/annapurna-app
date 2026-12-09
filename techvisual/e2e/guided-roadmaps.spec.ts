import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('the AI roadmap starts with a Python exercise and resumes after a reload', async ({ page }) => {
  await page.goto('/career-paths/ai-engineer');
  const guide = page.getByTestId('guided-roadmap');
  await expect(guide.getByText('Step 1. Learn Python and save your first script')).toBeVisible();
  await expect(guide.getByRole('link', { name: 'Download the Python ticket starter' })).toBeVisible();
  await expect(guide.getByRole('link', { name: 'Python tutorial', exact: true })).toHaveAttribute('href', 'https://docs.python.org/3/tutorial/');
  const download = await page.request.get('/starters/ai-ticket-summary.py');
  expect(await download.text()).toContain('def summarize(records)');
  await guide.getByRole('checkbox', { name: 'Mark Step 1 complete' }).check();
  await expect(guide.getByText('1 of 6 steps complete')).toBeVisible();
  await page.reload();
  await expect(guide.getByRole('checkbox', { name: 'Mark Step 2 complete' })).toBeVisible();
  await guide.getByText('Step 1. Learn Python and save your first script').click();
  await expect(guide.getByRole('checkbox', { name: 'Mark Step 1 complete' })).toBeChecked();
  await page.getByText('Detailed skill map', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Skills and prerequisites' })).toBeVisible();
});

test('Cloud and Networking are linked and show lessons, practice, and sources', async ({ page }) => {
  await page.goto('/career-paths/cloud');
  const guide = page.getByTestId('guided-roadmap');
  await expect(guide.getByText('Step 1. Learn Linux and basic networking')).toBeVisible();
  await guide.getByRole('link', { name: 'Review the Network Engineer roadmap' }).click();
  await expect(page.getByRole('heading', { name: 'Network Engineer', exact: true })).toBeVisible();
  await expect(guide.getByText('Step 1. Trace what happens when a website opens')).toBeVisible();
  await guide.getByText('Sources and further reading').click();
  const refs = guide.getByRole('link', { name: 'What happens when you open a website? references', exact: false });
  const firstReference = refs.or(guide.locator('a[href$="#references"]')).first();
  await expect(firstReference).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await firstReference.click();
  await expect(page).toHaveURL(/#references$/);
  await expect(page.getByTestId('references')).toBeInViewport({ ratio: 0.1 });
});

test('manual QA is first and finishing Software QA carries into SDET', async ({ page }) => {
  await page.goto('/career-paths/qa-automation');
  const guide = page.getByTestId('guided-roadmap');
  await expect(guide.getByText('Step 1. Complete the manual testing foundation first')).toBeVisible();
  await expect(guide.getByText('Step 2. Learn coding basics and turn a manual case into an assertion')).toBeVisible();
  await page.getByTestId('career-readiness').getByRole('link', { name: 'Software QA Engineer', exact: true }).click();
  await expect(page).toHaveURL(/\/career-paths\/qa-engineer$/);
  for (const stepId of ['requirements', 'defects', 'release']) {
    const step = guide.locator(`[data-step="${stepId}"]`);
    if (await step.locator('details').getAttribute('open') === null) await step.locator('summary').click();
    if (stepId === 'defects') {
      await step.getByRole('link', { name: /checkout.*automation|playwright/i }).click();
      await expect(page).toHaveURL(/\/projects\/checkout-browser-automation$/);
      const fixture = page.getByTestId('workbench');
      await expect(fixture.getByLabel('Displayed subtotal')).toHaveText('150 cents');
      await fixture.getByRole('button', { name: 'Add one item' }).click();
      await expect(fixture.getByLabel('Displayed subtotal')).not.toHaveText('300 cents');
      await fixture.getByLabel('Checkout candidate').selectOption('fixed');
      await fixture.getByRole('button', { name: 'Add one item' }).click();
      await expect(fixture.getByLabel('Displayed subtotal')).toHaveText('300 cents');
      await page.goBack();
      await expect(guide.locator('[data-step="defects"]')).toBeVisible();
      if (await step.locator('details').getAttribute('open') === null) await step.locator('summary').click();
    }
    await step.getByRole('checkbox').check();
  }
  await expect(guide.getByText('3 of 3 steps complete')).toBeVisible();
  await guide.getByRole('link', { name: 'Continue to QA Automation Engineer / SDET' }).click();
  await expect(guide.getByText('1 of 4 steps complete')).toBeVisible();
  await guide.locator('[data-step="manual-qa"] summary').click();
  await expect(guide.getByTestId('roadmap-foundation-complete')).toBeVisible();
});
