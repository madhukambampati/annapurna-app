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
