import { expect, test, type Page } from '@playwright/test';
import { checklistIds, labTasks } from '../src/platform/progress/catalogue';
import { emptyProgress, SECTION_IDS } from '../src/platform/progress/model';
import { STORAGE_KEYS } from '../src/lib/storage';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

const route = '/career-paths/etl-testing';
const at = '2026-01-01T00:00:00.000Z';

async function runExample(page: Page, values: number[]) {
  for (const [i, v] of values.entries()) await page.locator('.bench select').nth(i).selectOption(String(v));
  await page.getByText('Run example', { exact: true }).click();
}

test('all linked work completes ETL steps and the live lab percentage matches the roadmap', async ({ page }) => {
  const saved = emptyProgress();
  for (const id of ['sql-tables-joins', 'requirements-acceptance-criteria', 'test-design-techniques',
    'etl-vs-elt', 'data-quality-lineage', 'sql-indexes-query-plans']) {
    saved.lessons[id] = { sections: [...SECTION_IDS] };
  }
  for (const id of ['test-pyramid', 'etl-reconciliation', 'pipeline-replay']) {
    saved.labs[id] = { tasks: [...labTasks(id)!], completedAt: at };
  }
  saved.checklists['project-sql-performance-report'] = [...checklistIds('project-sql-performance-report')!];
  saved.assessments = [{ id: 'etl-testing', score: 15, total: 15, at, byTopic: { 'data-engineering': { correct: 15, total: 15 } } }];
  await page.goto(route);
  await page.evaluate(({ key, saved }) => localStorage.setItem(key, JSON.stringify(saved)), { key: STORAGE_KEYS.progress, saved });
  await page.reload();
  const guide = page.getByTestId('guided-roadmap');
  const banner = page.getByTestId('path-banner');
  const criteria = page.getByTestId('path-criteria');
  const complete = page.getByTestId('path-complete');
  const bar = guide.getByRole('progressbar');
  await expect(guide).toContainText('2 of 3 steps complete');
  await expect(page.getByTestId('path-coverage')).toContainText('1 resource list completed');
  await expect(criteria.locator('li[data-met=true]')).toHaveCount(2);
  await expect(complete).toHaveCount(0);
  await page.getByTestId('start-journey').click();
  await expect(page).toHaveURL(/\/labs\/map-refunds$/);
  const initial = (await banner.innerText()).match(/\d+%/)![0];
  await runExample(page, [1, 0]);
  await expect(banner).not.toContainText(initial);
  const partial = (await banner.innerText()).match(/\d+%/)![0];
  expect(partial).not.toBe('100%');
  await banner.getByRole('link', { name: 'View path' }).click();
  await expect(bar).toHaveAttribute('aria-valuenow', partial.slice(0, -1));
  await page.getByTestId('start-journey').click();
  await runExample(page, [1, 0]);
  await runExample(page, [1, 1]);
  await expect(banner).toContainText('100%');
  const next = page.getByTestId('study-next');
  await expect(next).toContainText('100%');
  await next.getByRole('link', { name: 'Back to your path' }).click();
  await expect(complete).toBeVisible();
  await expect(page.getByTestId('path-coverage')).toContainText('2 resource lists completed');
  await expect(bar).toHaveAttribute('aria-valuenow', '100');
  await expect(page.getByTestId('follow-path')).toHaveAttribute('aria-pressed', 'false');
  await page.reload();
  await expect(guide).toContainText('3 of 3 steps complete');
  await expect(complete).toContainText('Path complete');
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
  // Starting a linked lab over removes earned step and path credit.
  await guide.locator('.milestone-map button').first().click();
  await guide.getByRole('button', { name: 'Show all', exact: true }).click();
  await guide.locator('a[href="/labs/map-refunds"]').click();
  await page.getByTestId('lab-start-over').click();
  await page.getByTestId('lab-start-over-confirm').click();
  await expect(banner).not.toContainText('100%');
  await banner.getByRole('link').click();
  await expect(guide).toContainText('2 of 3 steps complete');
  await expect(complete).toHaveCount(0);
});

test('unfollowing survives manual checks, starting labs, View path and Back to your path', async ({ page }) => {
  await page.goto(route);
  const follow = page.getByTestId('follow-path');
  await follow.click();
  await expect(follow).toHaveAttribute('aria-pressed', 'true');
  await follow.click();
  await page.getByRole('checkbox', { name: 'Mark Step 1 complete' }).check();
  await expect(follow).toHaveAttribute('aria-pressed', 'false');
  const link = page.getByTestId('guided-roadmap').locator('a[href="/labs/etl-reconciliation"]');
  await link.click();
  await page.getByTestId('path-banner').getByRole('link').click();
  await expect(follow).toHaveAttribute('aria-pressed', 'false');
  await link.click();
  for (const row of [[0, 0, 0], [1, 1, 0], [1, 1, 1]]) await runExample(page, row);
  await page.getByTestId('study-next').getByRole('link', { name: 'Back to your path' }).click();
  await page.reload();
  await expect(follow).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByTestId('path-criteria').locator('li[data-met=true]')).toHaveCount(0);
  await expect(page.getByTestId('path-complete')).toHaveCount(0);
});
