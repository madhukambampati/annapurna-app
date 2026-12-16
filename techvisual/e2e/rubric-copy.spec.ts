import { expect, test } from '@playwright/test';
import { STORAGE_KEYS } from '../src/lib/storage';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

test('interview rubric ticks survive reload and filters separately from drafts and practice marks', async ({ page }) => {
  await page.goto('/interviews/etl-testing');
  const question = page.getByTestId('question-case-0');
  const answer = question.getByRole('textbox');
  const reveal = question.getByTestId('reveal-case-0');
  const mark = question.getByTestId('practised-case-0');
  const score = question.getByTestId('score-case-0');
  const points = question.getByRole('checkbox');
  const marker = 'private-interview-draft-5092';
  await answer.fill(marker);
  await reveal.click();
  await points.first().check();
  await points.last().check();
  await expect(score).toContainText('2 of 3 points');
  await expect(page.getByTestId('interview-set')).toContainText('0 of 6 practised');
  await mark.click();
  await expect(mark).toHaveAttribute('aria-pressed', 'true');
  const raw = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEYS.progress);
  expect(raw).not.toContain(marker);
  await page.reload();
  await expect(question).toContainText('2 of 3 rubric points');
  await expect(answer).toHaveValue('');
  await reveal.click();
  await expect(mark).toHaveAttribute('aria-pressed', 'true');
  await expect(points.first()).toBeChecked();
  await expect(points.nth(1)).not.toBeChecked();
  await expect(points.last()).toBeChecked();
  await expect(score).toContainText('2 of 3 points');
  await points.first().uncheck();
  await page.getByTestId('kind-filter').selectOption('scenario');
  await expect(question).toHaveCount(0);
  await page.getByTestId('kind-filter').selectOption('');
  await reveal.click();
  await expect(points.last()).toBeChecked();
  await expect(points.first()).not.toBeChecked();
  await expect(score).toContainText('1 of 3 points');
  await expect(mark).toHaveAttribute('aria-pressed', 'true');
  await expectNoHorizontalOverflow(page);
  await page.goto('/interviews/aws');
  await reveal.click();
  await expect(score).toContainText('0 of 3 points');
  await expect(mark).toHaveAttribute('aria-pressed', 'false');
});

test('project Copy reports success and failure in a polite status region without moving focus', async ({ page }) => {
  // Mock clipboard permissions to avoid reading or changing the tester’s system clipboard.
  await page.addInitScript(() => {
    let denied = true;
    Object.defineProperty(navigator, 'clipboard', { value: {
      writeText: async (code: string) => {
        if (denied) {
          denied = false;
          throw new DOMException('Cannot copy', 'NotAllowedError');
        }
        document.documentElement.dataset.copied = code;
      },
    } });
  });
  await page.goto('/projects/checkout-api-contract#setup');
  const sample = page.locator('#setup .code-sample').first();
  const control = sample.getByRole('button');
  const status = sample.getByRole('status');
  await expect(status).toHaveAttribute('aria-live', 'polite');
  await expect(status).toBeEmpty();
  await expect(control).toHaveAccessibleName('Copy');
  await control.press('Enter');
  await expect(status).toContainText('Copy failed');
  await expect(control).toBeFocused();
  await control.press('Enter');
  await expect(status).toHaveText('Copied to clipboard.');
  await expect(control).toHaveAccessibleName('Copied');
  await expect(control).toBeFocused();
  expect(await page.locator('html').getAttribute('data-copied')).toBe(await sample.locator('code').textContent());
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
});
