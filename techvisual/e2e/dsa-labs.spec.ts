import { expect, test, type Page } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const task = (page: Page, name: string) => page.getByTestId('lab-tasks').locator('[data-task="' + name + '"]');
const finish = async (page: Page) => {
  await button(page, 'Finish').click();
  await expect(button(page, 'Replay')).toBeEnabled();
};

test.describe('step through the workbenches with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('insert, close a gap, then restore a min-heap in both directions', async ({ page }) => {
    await page.goto('/labs/structure-workbench');
    await page.getByTestId('lab-starter-action').click();
    await button(page, 'Next').click();
    await expect(page.getByRole('img', { name: /^Working array/ })).toHaveAccessibleName(/slot 4 holds no value, slot 5 holds 57/);
    await button(page, 'Back').click();
    await expect(task(page, 'insert')).toHaveAttribute('data-done', 'false');
    await finish(page);
    await expect(task(page, 'insert')).toHaveAttribute('data-done', 'true');
    await expect(page.getByRole('img', { name: /^Working array/ })).toHaveAccessibleName(/slot 2 holds 25/);
    await page.getByLabel('Slot', { exact: true }).fill('6');
    await button(page, 'Delete').click();
    await expect(page.getByRole('alert')).toContainText('0 to 5');
    await expect(task(page, 'delete')).toHaveAttribute('data-done', 'false');
    await page.getByLabel('Slot', { exact: true }).fill('2');
    await button(page, 'Delete').click();
    await finish(page);
    await expect(page.getByRole('img', { name: /^Working array/ })).toHaveAccessibleName(/slot 2 holds 31/);
    await button(page, 'Min-heap').click();
    await button(page, 'Add value').click();
    await finish(page);
    await expect(page.getByRole('img', { name: /^Root 3,/ })).toBeVisible();
    await button(page, 'Add value').click();
    await expect(page.getByRole('alert')).toContainText('full');
    await button(page, 'Remove smallest').click();
    await finish(page);
    await expect(page.getByRole('img', { name: /^Root 8,/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Lab tasks complete' })).toBeVisible();
    await expectNoHorizontalOverflow(page);
    await expectNoA11yViolations(page);
    await page.getByTestId('sim-reset').click();
    await expect(page.getByRole('heading', { name: 'Tasks (4 of 4 done)' })).toBeVisible();
    await page.reload();
    await expect(task(page, 'pop')).toHaveAttribute('data-done', 'true');
    await page.getByTestId('lab-start-over').click();
    await page.getByTestId('lab-start-over-confirm').click();
    await expect(page.getByRole('heading', { name: 'Tasks (0 of 4 done)' })).toBeVisible();
  });

  test('compare counts, observe a missed match, repair it and verify the same target', async ({ page }) => {
    await page.goto('/labs/algorithm-race');
    await page.getByTestId('lab-starter-action').click();
    await button(page, 'Next').click();
    await expect(page.getByText('Searching · 1 check', { exact: true })).toHaveCount(2);
    await button(page, 'Binary steps').click();
    await page.getByText('Follow the Python code', { exact: true }).click();
    await expect(page.locator('.dsa-python [aria-current="step"]')).toContainText('lo = i + 1');
    await expectNoHorizontalOverflow(page);
    await finish(page);
    await expect(page.locator('.dsa-python [aria-current="step"]')).toContainText('return i');
    await expect(page.getByText('Found · 3 checks', { exact: true })).toBeVisible();
    await expect(page.getByText('Found · 7 checks', { exact: true })).toBeVisible();
    await button(page, 'Unsorted example').click();
    await button(page, 'Race searches').click();
    await finish(page);
    await expect(page.getByText(/Binary search missed 42/)).toBeVisible();
    await expect(task(page, 'miss')).toHaveAttribute('data-done', 'true');
    await button(page, 'Bubble sort').click();
    await button(page, 'Next').click();
    await expect(task(page, 'sort')).toHaveAttribute('data-done', 'false');
    await expectNoHorizontalOverflow(page);
    await finish(page);
    await expect(page.getByLabel('List', { exact: true })).toHaveValue('4, 7, 11, 18, 23, 31, 42');
    await expect(task(page, 'recover')).toHaveAttribute('data-done', 'false');
    await button(page, 'Race searches').click();
    await finish(page);
    await expect(page.getByText(/Repair verified/)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Lab tasks complete' })).toBeVisible();
    await expectNoHorizontalOverflow(page);
    await expectNoA11yViolations(page);
  });

  test('editing the case invalidates repair evidence and malformed input blocks execution', async ({ page }) => {
    await page.goto('/labs/algorithm-race');
    const list = page.getByLabel('List', { exact: true });
    const target = page.getByLabel('Target', { exact: true });
    await list.fill('1,,4');
    await expect(button(page, 'Race searches')).toBeDisabled();
    await expect(page.getByRole('alert')).toContainText('Check the list');
    await list.fill('8, 3, 4');
    await target.fill('8');
    await button(page, 'Race searches').click();
    await finish(page);
    await expect(task(page, 'miss')).toHaveAttribute('data-done', 'true');
    await target.fill('4');
    await button(page, 'Bubble sort').click();
    await finish(page);
    await button(page, 'Race searches').click();
    await finish(page);
    await expect(task(page, 'sort')).toHaveAttribute('data-done', 'false');
    await expect(task(page, 'recover')).toHaveAttribute('data-done', 'false');
  });
});
