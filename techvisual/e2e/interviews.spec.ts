import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

test('interview practice: reveal, rubric score and mark as practised', async ({ page }) => {
  await page.goto('/interviews');
  await expect(page.getByTestId('interview-sets').getByRole('listitem')).toHaveCount(5);
  await page.getByTestId('interview-card-devops').getByRole('link').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('DevOps Engineer interview questions');

  await page.getByTestId('reveal-pod-crashloop').click();
  const answer = page.getByTestId('answer-pod-crashloop');
  await expect(answer).toContainText('Model answer');
  await answer.getByRole('checkbox').first().check();
  await expect(page.getByTestId('score-pod-crashloop')).toContainText('1 of 4');
  await page.getByTestId('practised-pod-crashloop').click();
  await expect(page.getByTestId('interview-set')).toContainText('1 of 6 practised');
  await expectNoA11yViolations(page);
  await expectNoHorizontalOverflow(page);

  await page.getByTestId('kind-filter').selectOption('behavioural');
  await expect(page.locator('[data-testid^="question-"]')).toHaveCount(1);
});

test('draft career paths link to the interview index, not a missing page', async ({ page }) => {
  await page.goto('/career-paths/sre');
  await expect(page.getByRole('link', { name: 'Interview preparation', exact: true }).last()).toHaveAttribute('href', '/interviews');
});
