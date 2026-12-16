import { expect, test } from '@playwright/test';
import { ASSESSMENTS } from '../src/data/assessments';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

test('take an assessment: score, topic breakdown and saved attempt', async ({ page }) => {
  await page.goto('/assessments');
  await expect(page.getByTestId('assessment-list').getByRole('listitem')).toHaveCount(ASSESSMENTS.length);
  await page.getByTestId('assessment-card-ai-engineering').getByRole('link').click();
  await page.getByTestId('assessment-begin').click();
  const questions = page.locator('[data-testid^="quiz-q-"][data-testid$="-opt-0"]');
  await expect(questions).toHaveCount(15);
  const n = await questions.count();
  for (let i = 0; i < n; i++) await page.getByTestId(`quiz-q-${i}-opt-0`).check();
  await page.getByTestId('assessment-quiz-submit').click();
  await expect(page.getByTestId('assessment-result')).toBeVisible();
  await expect(page.getByTestId('topic-breakdown')).toContainText('AI');
  await expect(page.getByTestId('attempt-history').getByRole('listitem')).toHaveCount(1);
  await expectNoA11yViolations(page);
  await expectNoHorizontalOverflow(page);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('techvisual.progress.v2') ?? '{}'));
  expect(saved.assessments[0]).toMatchObject({ id: 'ai-engineering', total: 15 });
  await page.getByTestId('assessment-quiz-retry').click();
  await expect(page.getByTestId('assessment-result')).toHaveCount(0);
  await expect(page.getByTestId('assessment-quiz').locator('input:checked')).toHaveCount(0);
  await expect(page.getByTestId('assessment-quiz-submit')).toBeDisabled();
  const first = page.getByTestId('quiz-q-0').locator('input').first();
  await expect(first).toBeFocused();
  await expect(first).toBeInViewport();
  await expect(page.getByTestId('attempt-history').getByRole('listitem')).toHaveCount(1);
});

for (const id of ['aws', 'azure', 'etl-testing', 'cypress', 'selenium', 'spark', 'jenkins', 'power-bi', 'data-structures', 'algorithms', 'quantum-computing', 'data-scientist']) {
  test(id + ' assessment requires all 15 answers and saves the result locally', async ({ page }) => {
    await page.goto('/assessments/' + id);
    const samePool = ['aws', 'azure', 'etl-testing', 'cypress', 'selenium', 'spark', 'jenkins', 'power-bi'].includes(id);
    await expect(page.getByTestId('assessment-start')).toContainText(samePool ? 'the same questions' : 'Some questions may repeat');
    await page.getByTestId('assessment-begin').click();
    const submit = page.getByTestId('assessment-quiz-submit');
    await expect(page.locator('[data-testid^="quiz-q-"][data-testid$="-opt-0"]')).toHaveCount(15);
    for (let i = 0; i < 15; i++) {
      await expect(submit).toBeDisabled();
      await page.getByTestId('quiz-q-' + i + '-opt-0').check();
    }
    await submit.click();
    await expect(page.getByTestId('assessment-result')).toBeVisible();
    await page.getByTestId('assessment-retake').click();
    await expect(page.getByTestId('assessment-result')).toHaveCount(0);
    await expect(page.getByTestId('quiz-q-0').locator('input').first()).toBeFocused();
    await expect(submit).toBeDisabled();
    await page.reload();
    await expect(page.getByTestId('attempt-history').getByRole('listitem')).toHaveCount(1);
    await expectNoHorizontalOverflow(page);
  });
}
