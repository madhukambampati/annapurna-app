import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

const path = '/career-paths/data-scientist';

test('find Data Scientist from Home, follow the eight steps and resume from SQL', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.totals strong').first()).toHaveText('30');
  await page.getByTestId('path-data-scientist').getByRole('link').first().click();
  await expect(page).toHaveURL(path);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Data Scientist');
  const guide = page.getByTestId('guided-roadmap');
  await expect(guide.getByTestId('start-journey')).toHaveAttribute('href', '/learn/programming/variables-types-and-memory');
  await page.getByRole('button', { name: 'Follow this path' }).click();
  await guide.getByRole('checkbox', { name: 'Mark Step 1 complete' }).check();
  await page.reload();
  await expect(page.getByRole('button', { name: /Following this path/ })).toBeVisible();
  await expect(guide.getByText('1 of 8 steps complete')).toBeVisible();
  await expect(guide.getByRole('checkbox', { name: 'Mark Step 2 complete' })).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
  await page.getByRole('link', { name: 'Browse Data Science lessons and practice' }).click();
  await expect(page).toHaveURL('/learn/data-science');
  for (const lesson of ['sampling-and-averages', 'cleaning-order-data', 'churn-thresholds', 'ab-testing']) {
    await expect(page.locator('a[href="/learn/data-science/' + lesson + '"]').first()).toBeVisible();
  }
  await expectNoHorizontalOverflow(page);
});

test('Data Science search leads to the career path, portfolio and assessment', async ({ page }) => {
  await page.goto('/search?q=data%20science');
  await page.locator('a[href="' + path + '"]').first().click();
  await expect(page).toHaveURL(path);
  for (const url of ['/labs/checkout-experiment', '/projects/checkout-decision', '/interviews/data-scientist', '/assessments/data-scientist']) {
    await expect(page.locator('a[href="' + url + '"]').first()).toBeAttached();
  }
  await page.goto('/projects/checkout-decision');
  await expect(page.getByTestId('project-steps').getByRole('checkbox')).toHaveCount(6);
  const starter = await page.request.get('/starters/checkout-decision.py');
  expect(starter.ok()).toBe(true);
  expect(await starter.text()).toContain('def ');
  await expectNoHorizontalOverflow(page);
  await page.goto('/interviews/data-scientist');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Data Scientist');
  await page.goto('/assessments/data-scientist');
  await page.getByTestId('assessment-begin').click();
  await expect(page.getByTestId('assessment-quiz').getByRole('group')).toHaveCount(15);
  await expectNoHorizontalOverflow(page);
});

test('keyboard users can scroll enlarged results and skip the extra tab stop when they fit', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/learn/data-science/churn-thresholds');
  const box = page.getByTestId('churn-thresholds-exp').locator('.table-scroll');
  const table = box.getByRole('table');
  await table.evaluate(element => { element.style.fontSize = '1.6rem'; });
  await expect(box).toHaveAttribute('tabindex', '0');
  await expect(box).toHaveAccessibleName(/.+/);
  await box.press('ArrowRight');
  await expect.poll(() => box.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
  await expectNoHorizontalOverflow(page);
  await table.evaluate(element => { element.style.removeProperty('font-size'); });
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(box).not.toHaveAttribute('tabindex', '0');
});
