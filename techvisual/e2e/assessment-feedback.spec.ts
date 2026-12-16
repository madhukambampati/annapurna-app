import { expect, test } from '@playwright/test';
import { ASSESSMENTS } from '../src/data/assessments';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

test('assessment difficulty survives reload and a return from a filtered card', async ({ page }) => {
  await page.goto('/assessments?level=unknown');
  const filter = page.getByRole('combobox', { name: 'Difficulty' });
  const cards = page.getByTestId('assessment-list').getByRole('listitem');
  await expect(filter).toHaveValue('');
  await expect(cards).toHaveCount(ASSESSMENTS.length);
  await filter.selectOption('beginner');
  await expect(page).toHaveURL(/\/assessments\?level=beginner$/);
  await page.reload();
  await expect(cards).toHaveCount(ASSESSMENTS.filter(a => a.level === 'beginner').length);
  const etl = page.getByTestId('assessment-card-etl-testing');
  await expect(etl).toContainText('Beginner');
  await expectNoHorizontalOverflow(page);
  await etl.getByRole('link').click();
  await expect(page.getByTestId('assessment-begin')).toBeVisible();
  await page.goBack();
  await expect(filter).toHaveValue('beginner');
  await filter.selectOption('');
  await expect(cards).toHaveCount(ASSESSMENTS.length);
});

test('submit explains remaining answers and My Learning keeps the score and retake count', async ({ page }) => {
  await page.goto('/assessments/etl-testing');
  await page.getByTestId('assessment-begin').click();
  const submit = page.getByTestId('assessment-quiz-submit');
  await expect(submit).toBeDisabled();
  await expect(submit).toHaveAccessibleDescription('15 questions left to answer');
  for (let i = 0; i < 14; i++) await page.getByTestId('quiz-q-' + i + '-opt-0').check();
  await expect(submit).toHaveAccessibleDescription('1 question left to answer');
  await page.getByTestId('quiz-q-14-opt-0').check();
  await expect(submit).not.toHaveAttribute('aria-describedby');
  await submit.click();
  await expect(page.getByTestId('assessment-result')).toBeVisible();

  // Use the corrections offered by the quiz on the same-question retry.
  const corrections = await page.getByTestId('assessment-quiz').locator('.quiz__opt--correct input')
    .evaluateAll(inputs => inputs.map(input => input.getAttribute('data-testid')!));
  expect(corrections).toHaveLength(15);
  await page.getByTestId('assessment-quiz-retry').click();
  for (const id of corrections) await page.getByTestId(id).check();
  await submit.click();
  await expect(page.getByTestId('assessment-quiz-result')).toHaveAttribute('data-score', '15');

  await page.goto('/my-learning');
  await expect(page.getByTestId('stat-quizzes')).toHaveText('0');
  await expect(page.getByTestId('stat-assessments')).toHaveText('2');
  const row = page.getByTestId('assessment-history-etl-testing');
  await expect(row.getByRole('link')).toHaveAttribute('href', '/assessments/etl-testing');
  await expect(row.locator('td[data-label="Saved attempts"]')).toHaveText('2');
  await expect(row.locator('td[data-label="Latest score"]')).toHaveText('15 of 15 (100%)');
  await expect(row.locator('td[data-label="Best score"]')).toHaveText('15 of 15 (100%)');
  await expect(row.locator('td[data-label="Result"]')).toHaveText('Passed');
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
});
