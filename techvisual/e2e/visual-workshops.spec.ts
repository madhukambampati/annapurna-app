import { expect, test, type Page } from '@playwright/test';
import { ACTIVITIES } from '../src/lesson-kit/beginner/activities';
import { LESSON_PREVIEWS } from '../src/lesson-kit/beginner/lessonPredictions';
import { PILOT_LESSONS } from '../src/lesson-kit/beginner/pilots';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';
import { lessonUrl } from './urls';

async function openWorkshop(page: Page, id: string) {
  await page.goto(lessonUrl(id));
  const workshop = page.getByTestId('visual-workshop');
  await expect(workshop).toBeVisible();
  return workshop;
}

test('both catalogues feature the same ten workshops', async ({ page }) => {
  for (const path of ['/learn', '/visual-learning']) {
    await page.goto(path);
    const catalogue = page.getByRole('region', { name: 'Start with a visual workshop' });
    await expect(catalogue.getByRole('link')).toHaveCount(10);
    for (const id of PILOT_LESSONS) await expect(catalogue.locator(`a[href="${lessonUrl(id)}"]`)).toBeVisible();
  }
  const lessons = page.getByRole('region', { name: 'More interactive lessons' });
  await expect(lessons.locator('a[href^="/learn/"]').first()).toHaveAttribute('href', lessonUrl('classes-and-objects'));
});

for (const [id, { question }] of Object.entries(LESSON_PREVIEWS)) {
  test(`${id} explains each prediction and keeps it separate from the quiz`, async ({ page }) => {
    await page.goto(lessonUrl(id));
    const prediction = page.locator('#lesson-prediction');
    await prediction.locator('summary').click();
    const answers = prediction.getByRole('button');
    for (const [index, option] of question.options.entries()) {
      await answers.nth(index).click();
      await expect(answers.nth(index)).toHaveAttribute('aria-pressed', 'true');
      await expect(answers.nth(question.correct)).toContainText('Correct answer');
      await expect(prediction.getByTestId('workshop-answer')).toContainText(index === question.correct ? 'Correct.' : question.hints![index]!);
      await expect(answers.nth(index)).toContainText(option);
    }
    await expect(page.locator('#quiz legend').filter({ hasText: question.question })).toHaveCount(0);
    const words = page.locator('#lesson-words');
    const toggle = words.locator('summary');
    await expect(toggle).toHaveText('Words used in this lesson');
    await expect(words.locator('dd').first()).toBeVisible();
    await toggle.click();
    await expect(words.locator('dd').first()).toBeHidden();
    await toggle.press('Enter');
    await expect(words.locator('dd').first()).toBeVisible();
  });
}

test('Python beginner changes and checks real output, breaks a loop and repairs it', async ({ page }) => {
  const work = await openWorkshop(page, 'control-flow-functions');
  const next = (label: string) => work.getByRole('button', { name: `Continue to ${label}` }).click();
  await work.getByRole('button', { name: 'Run next line' }).click();
  await expect(work.getByTestId('trace-memory')).toContainText('total0');
  await expect(work.getByTestId('trace-output')).toHaveText('Waiting for print');
  await next('Predict');
  await work.getByRole('button', { name: 'Four', exact: true }).click();
  await expect(work.getByTestId('workshop-answer')).toContainText('third trip');
  await expect(work.getByRole('button', { name: 'Continue to Interact' })).toBeDisabled();
  await work.getByRole('button', { name: 'Six', exact: true }).click();
  await next('Interact');
  await work.getByRole('button', { name: 'Run to the end' }).click();
  await expect(work.getByTestId('trace-output')).toHaveText('6');
  await next('Understand');
  await next('Practise');
  const editor = work.getByLabel('Edit Python code');
  await editor.fill('total = 0\nfor trip in range(4):\n    total = total + 2\nprint(total)');
  await work.getByRole('button', { name: 'Run to the end' }).click();
  await expect(work.getByTestId('trace-output')).toHaveText('8');
  await next('Break');
  await work.getByRole('button', { name: 'Load broken code' }).click();
  await work.getByRole('button', { name: 'Run to the end' }).click();
  await expect(work.getByTestId('trace-caption')).toContainText('indented');
  await next('Fix');
  await editor.fill('total = 0\nfor trip in range(3):\n    total = total + 2\nprint(total)');
  await work.getByRole('button', { name: 'Run to the end' }).click();
  await next('Validate');
  await work.getByRole('button', { name: 'Once, after all trips', exact: true }).click();
  await expect(work.getByRole('link', { name: 'Take the lesson quiz' })).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
});

test('variables workshop teaches a first line, an edit, and recovery from a text-number error', async ({ page }) => {
  const work = await openWorkshop(page, 'variables-types-memory');
  const next = (label: string) => work.getByRole('button', { name: `Continue to ${label}` }).click();
  const play = () => work.getByRole('button', { name: 'Run to the end' }).click();
  await work.getByRole('button', { name: 'Run next line' }).press('Enter');
  await expect(work.getByTestId('trace-memory')).toContainText('tickets2');
  await next('Predict');
  await work.getByRole('button', { name: '3', exact: true }).click();
  await next('Interact');
  await play();
  await expect(work.getByTestId('trace-output')).toHaveText('3');
  await next('Understand');
  await next('Practise');
  const editor = work.getByLabel('Edit Python code');
  await editor.fill('tickets = 4\ntickets = tickets + 1\nprint(tickets)');
  await play();
  await expect(work.getByTestId('trace-output')).toHaveText('5');
  await next('Break');
  await work.getByRole('button', { name: 'Load broken code' }).click();
  await play();
  await expect(work.getByTestId('trace-caption')).toContainText('cannot add text and a number');
  await expectNoHorizontalOverflow(page);
  await next('Fix');
  await editor.fill('tickets = 2\ntickets = tickets + 1\nprint(tickets)');
  await play();
  await expect(work.getByTestId('trace-output')).toHaveText('3');
  await next('Validate');
  await work.getByRole('button', { name: 'tickets = tickets + 1', exact: true }).click();
  await expect(work.getByRole('link', { name: 'Take the lesson quiz' })).toBeVisible();
});

for (const [id, activity] of Object.entries(ACTIVITIES)) {
  test(`${id} guided scene supports evidence through a prediction, failure and repair`, async ({ page }) => {
    const work = await openWorkshop(page, id);
    const next = (label: string) => work.getByRole('button', { name: `Continue to ${label}` }).click();
    const run = async () => {
      for (let i = 1; i < activity.positions; i++) await work.getByRole('button', { name: activity.run, exact: true }).click();
    };
    await work.getByRole('button', { name: 'I’ve looked at the starting setup' }).click();
    await next('Predict');
    await work.getByRole('button', { name: activity.predict.options[activity.predict.correct], exact: true }).click();
    await next('Interact');
    await run();
    await next('Understand');
    await next('Practise');
    await work.getByRole('button', { name: activity.choices[1], exact: true }).click();
    await run();
    await next('Break');
    await work.getByRole('button', { name: activity.faultLabel, exact: true }).click();
    const failed = await work.getByTestId('workshop-result').innerText();
    await expectNoHorizontalOverflow(page);
    await next('Fix');
    await work.getByRole('button', { name: activity.fixLabel, exact: true }).click();
    if (activity.layout === 'cluster') await work.getByRole('button', { name: activity.choices[0], exact: true }).click();
    if (id === 'sql-tables-joins') {
      await expect(work.getByRole('button', { name: 'Continue to Validate' })).toBeDisabled();
      await expect(work.getByTestId('workshop-result')).toContainText('Customer number rule on');
      await work.getByRole('button', { name: 'Retry receipt #104', exact: true }).click();
      await expect(work.getByTestId('workshop-result')).toContainText('Receipt #104 rejected');
      await expect(work.getByRole('table', { name: 'Receipts' }).getByRole('row')).toHaveCount(3);
    } else await run();
    await expect(work.getByTestId('workshop-result')).not.toHaveText(failed);
    await next('Validate');
    await work.getByRole('button', { name: activity.validate.options[activity.validate.correct], exact: true }).click();
    await expect(work.getByRole('link', { name: 'Take the lesson quiz' })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });
}

test('the learner reviews the starter and runs a simulation and the roadmap opens a milestone', async ({ page }) => {
  await page.goto('/labs/inference-serving');
  await page.getByTestId('lab-starter-action').click();
  await expect(page.getByTestId('terminal-input')).toHaveValue('benchmark steady');
  await expect(page.locator('[data-task][data-done=true]')).toHaveCount(0);
  await page.getByTestId('terminal-run').click();
  await expect(page.getByTestId('inference-results')).toContainText('12 of 12');
  await page.goto('/career-paths/inference-engineering');
  const milestones = page.getByTestId('milestone-map');
  await milestones.getByRole('button', { name: /Fit a model/ }).click();
  await expect(page.locator('#milestone-memory summary')).toBeFocused();
  await expect(page.locator('#milestone-memory')).toHaveAttribute('open', '');
  await expectNoHorizontalOverflow(page);
});

test('an existing lesson keeps deep links and technology-specific experiments', async ({ page }) => {
  await page.goto(`${lessonUrl('load-balancing')}#config`);
  await expect(page.locator('#config > details')).toHaveAttribute('open', '');
  await expect(page.locator('#interview > details')).not.toHaveAttribute('open', '');
  await expect(page.getByRole('navigation', { name: 'Guided lesson sequence' })).toBeVisible();
  await page.getByTestId('exp-slow').check();
  await expect(page.getByTestId('exp-slow')).toBeChecked();
});
