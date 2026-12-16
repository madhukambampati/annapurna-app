import { expect, test, type Page } from '@playwright/test';
import balancing from '../content/load-balancing/en.json' with { type: 'json' };
import variables from '../content/variables-types-memory/en.json' with { type: 'json' };
import { expectNoHorizontalOverflow, lessonUrl } from './helpers';

async function takeQuiz(page: Page, questions: { correct: number[]; options: string[] }[], score: number) {
  for (const [index, question] of questions.entries()) {
    const answers = index < score ? question.correct : [question.options.findIndex((_, i) => !question.correct.includes(i))];
    for (const answer of answers) {
      await page.getByTestId(`quiz-q-${index}-opt-${answer}`).check();
    }
  }
  await page.getByTestId('quiz-submit').click();
  await expect(page.getByTestId('quiz-result')).toHaveAttribute('data-score', String(score));
}

async function expectQuizCreditOnly(page: Page) {
  await expect(page.getByTestId('lesson-quiz-next')).toContainText('You passed the quiz.');
  await expect(page.getByTestId('study-next')).toHaveCount(0);
}

test('quiz-first learners can follow all seven hints after switching out of the guided workshop', async ({ page }) => {
  await page.goto(lessonUrl('load-balancing') + '#quiz');
  await expect(page.locator('#quiz')).toContainText('Score at least 80% (4 of 5 correct).');
  await takeQuiz(page, balancing.quiz, 5);
  await expectQuizCreditOnly(page);
  await expect(page.getByTestId('lesson-quiz-history')).toContainText('Best score 5 out of 5 · 1 attempt');
  const checklist = page.locator('#lesson-checklist');
  const jump = (section: string) => checklist.locator(`a[href$="#${section}"]`).click();
  await page.getByTestId('lesson-quiz-next').getByRole('link', { name: 'finish the workshop' }).click();
  await expect(page.locator('#guided-practice')).toBeVisible();
  await checklist.locator('summary').click();
  await expect(checklist.locator('li')).toHaveCount(7);
  await expect(checklist).toContainText('visit every frame');
  await expectNoHorizontalOverflow(page);

  // Both reading sections remount here. Their visibility observers must reattach.
  for (const section of ['analogy', 'explanation']) {
    await jump(section);
    await expect(page.locator('#' + section)).toBeInViewport();
    await expect(checklist.locator('li').filter({ has: page.locator('#credit-' + section) })).toContainText('Done');
  }
  await jump('diagram');
  const next = page.locator('#diagram').getByTestId('ctrl-next');
  await expect(next).toBeEnabled();
  for (let step = 0; step < 20 && await next.isEnabled(); step++) await next.click();
  await expect(next).toBeDisabled();
  await jump('experiment');
  await page.getByTestId('exp-slow').check();
  await jump('breakIt');
  await page.getByTestId('break-crash-s1').click();
  await jump('interview');
  await expect(page.getByTestId('lesson-quiz-next')).toContainText('the last part');
  await page.getByTestId('interview-item').first().locator('summary').click();
  await expect(page.getByTestId('study-next')).toContainText('Lesson complete');
  await expect(checklist.getByText('Done', { exact: true })).toHaveCount(7);
  await page.reload();
  await expect(checklist.locator('summary')).toContainText('Lesson complete');
  await expect(page.getByTestId('lesson-quiz-history')).toContainText('1 attempt');
});

test('visual workshops also link back to the actionable checklist after a quiz pass', async ({ page }) => {
  await page.goto(lessonUrl('variables-types-memory') + '#quiz');
  await takeQuiz(page, variables.quiz, 3);
  await expect(page.getByTestId('lesson-quiz-next')).toHaveCount(0);
  await page.getByTestId('quiz-retry').click();
  await takeQuiz(page, variables.quiz, 4);
  await expectQuizCreditOnly(page);
  await expect(page.getByTestId('lesson-quiz-history')).toContainText('Best score 4 out of 5 · 2 attempts');
  const guidance = page.getByTestId('lesson-quiz-next');
  await expect(guidance.getByRole('link', { name: 'finish the workshop' })).toHaveAttribute('href', /#visual-practice$/);
  await guidance.getByRole('link', { name: 'review the checklist' }).click();
  await expect(page.locator('#lesson-checklist summary')).toBeFocused();
  await expect(page.locator('#credit-interview')).toBeVisible();
  await expectNoHorizontalOverflow(page);
});
