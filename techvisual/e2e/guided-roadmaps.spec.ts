import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('the AI roadmap starts with a Python exercise and resumes after a reload', async ({ page }) => {
  await page.goto('/career-paths/ai-engineer');
  const guide = page.getByTestId('guided-roadmap');
  await expect(guide.getByText('Step 1. Python')).toBeVisible();
  await expect(guide.getByRole('link', { name: 'Download the Python ticket starter' })).toBeVisible();
  await expect(guide.getByRole('link', { name: 'Python tutorial', exact: true })).toHaveAttribute('href', 'https://docs.python.org/3/tutorial/');
  const download = await page.request.get('/starters/ai-ticket-summary.py');
  expect(await download.text()).toContain('def summarize(records)');
  await guide.getByRole('checkbox', { name: 'Mark Step 1 complete' }).check();
  await expect(guide.getByText('1 of 12 steps complete')).toBeVisible();
  await page.reload();
  await expect(guide.getByRole('checkbox', { name: 'Mark Step 2 complete' })).toBeVisible();
  await guide.getByText('Step 1. Python').click();
  await expect(guide.getByRole('checkbox', { name: 'Mark Step 1 complete' })).toBeChecked();
  await page.getByTestId('path-more').locator('summary').first().click();
  await page.getByText('Detailed skill map', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Skills and prerequisites' })).toBeVisible();
});

test('Cloud and Networking are linked and show lessons, practice, and sources', async ({ page }) => {
  await page.goto('/career-paths/cloud');
  const guide = page.getByTestId('guided-roadmap');
  await expect(guide.getByText('Step 1. Linux')).toBeVisible();
  await guide.getByRole('link', { name: 'Review the Network Engineer roadmap' }).click();
  await expect(page.getByRole('heading', { name: 'Network Engineer', exact: true })).toBeVisible();
  await expect(guide.getByText('Step 1. How the internet works')).toBeVisible();
  const more = page.getByTestId('path-more');
  await more.locator('summary').first().click();
  await more.getByText('Sources and further reading').click();
  const refs = more.getByRole('link', { name: 'What happens when you open a website? references', exact: false });
  const firstReference = refs.or(more.locator('a[href$="#references"]')).first();
  await expect(firstReference).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await firstReference.click();
  await expect(page).toHaveURL(/#references$/);
  await expect(page.getByTestId('references')).toBeInViewport({ ratio: 0.1 });
});

test('manual QA is first and finishing Software QA carries into SDET', async ({ page }) => {
  await page.goto('/career-paths/qa-automation');
  const guide = page.getByTestId('guided-roadmap');
  await expect(guide.getByText('Step 1. Manual testing')).toBeVisible();
  await expect(guide.getByText('Step 2. Coding basics')).toBeVisible();
  await page.getByTestId('path-more').locator('summary').first().click();
  await page.getByTestId('career-readiness').getByRole('link', { name: 'Software QA Engineer', exact: true }).click();
  await expect(page).toHaveURL(/\/career-paths\/qa-engineer$/);
  for (const stepId of ['requirements', 'defects-4', 'release-2']) {
    const step = guide.locator(`[data-step="${stepId}"]`);
    if (await step.locator('details').getAttribute('open') === null) await step.locator('summary').click();
    if (stepId === 'defects-4') {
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
      await expect(guide.locator('[data-step="defects-4"]')).toBeVisible();
      if (await step.locator('details').getAttribute('open') === null) await step.locator('summary').click();
    }
    await step.getByRole('checkbox').check();
  }
  await expect(guide.getByText('7 of 7 steps complete')).toBeVisible();
  await guide.getByRole('link', { name: 'Continue to QA Automation Engineer / SDET' }).click();
  await expect(guide.getByText('1 of 12 steps complete')).toBeVisible();
  await guide.locator('[data-step="manual-qa"] summary').click();
  await expect(guide.getByTestId('roadmap-foundation-complete')).toBeVisible();
});

test('a first-time programmer can return from the language course and start ML without deployment detours', async ({ page }) => {
  await page.goto('/career-paths/ai-engineer');
  await page.getByTestId('path-coding').getByRole('link', { name: /Python course/ }).click();
  await expect(page.locator('#program-heading')).toContainText('What is programming?');
  await page.getByRole('link', { name: /Back to AI Engineer/ }).click();
  await expect(page).toHaveURL(/ai-engineer#milestone-python$/);
  await expect(page.getByTestId('follow-path')).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('checkbox', { name: 'Mark Step 1 complete' }).check();
  const activity = page.locator('#milestone-ml .study-link');
  await expect(activity).toHaveCount(2);
  await expect(activity.nth(1)).toHaveAttribute('href', '/labs/ml-training');
  await page.reload();
  await expect(activity.first()).toBeVisible();
});
