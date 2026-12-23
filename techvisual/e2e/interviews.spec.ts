import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { ASSESSMENTS } from '../src/data/assessments';
import { CAREER_PATHS } from '../src/data/careers';
import { INTERVIEW_SETS } from '../src/data/interviews';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

test('interview practice: reveal, rubric score and mark as practised', async ({ page }) => {
  await page.goto('/interviews');
  await expect(page.getByTestId('interview-sets').getByRole('listitem')).toHaveCount(INTERVIEW_SETS.length);
  await expect(page.getByRole('heading', { name: 'Other career paths' })).toHaveCount(0);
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

test('every career path links to its own interview set', async ({ page }) => {
  await page.goto('/career-paths/sre');
  await page.getByTestId('path-more').locator('summary').first().click();
  await expect(page.getByRole('link', { name: 'Interview questions for Site Reliability Engineer' })).toHaveAttribute('href', '/interviews/sre');
  await expect(page.getByRole('link', { name: 'Site reliability engineering assessment' })).toHaveAttribute('href', '/assessments/sre');
  await page.getByRole('link', { name: 'Interview questions for Site Reliability Engineer' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Site Reliability Engineer interview questions');
});

for (const p of CAREER_PATHS) {
  test(p.id + ' career, interview and assessment are accessible', async ({ page }) => {
    await page.goto(`/career-paths/${p.id}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(p.title);
    await expect(page.getByTestId('draft-path-note')).toHaveCount(0);
    const landmarks = await new AxeBuilder({ page }).withRules(['landmark-complementary-is-top-level']).analyze();
    expect(landmarks.violations, p.id).toEqual([]);
    await expectNoA11yViolations(page);
    await page.getByTestId('path-more').locator('summary').first().click();
    await expectNoA11yViolations(page);
    await expectNoHorizontalOverflow(page);
    await page.getByRole('link', { name: `Interview questions for ${p.title}` }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(`${p.title} interview questions`);
    await expectNoA11yViolations(page);
    const set = INTERVIEW_SETS.find(x => x.pathId === p.id)!;
    const kinds = [...new Set(set.questions.map(q => q.kind))].sort();
    const values = await page.getByTestId('kind-filter').locator('option').evaluateAll(options => options.map(o => o.getAttribute('value')));
    expect(values.sort()).toEqual(['', ...kinds]);
    const a = ASSESSMENTS.find((x) => x.pathId === p.id)!;
    await page.goto(`/assessments/${a.id}`);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(a.title);
    await expectNoHorizontalOverflow(page);
  });
}
