import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import variables from '../content/variables-types-memory/en.json' with { type: 'json' };
import subnets from '../content/ip-subnets/en.json' with { type: 'json' };
import { predictOutcome } from '../src/lesson-kit/beginner/modelChallenge';
import { makeText } from '../src/lesson-kit/text';
import { EXPERIMENT } from '../src/lessons/ip-subnets/sim';
import { STORAGE_KEYS } from '../src/lib/storage';
import { expectNoHorizontalOverflow, lessonUrl } from './helpers';

const python = lessonUrl('variables-types-memory');
const marker = 'private_ticket_count';
const code = `${marker} = 4\n${marker} = ${marker} + 1\nprint(${marker})`;
const draftData = (page: Page) => page.evaluate(key => localStorage.getItem(key), STORAGE_KEYS.lessonDrafts);
const continueLink = (page: Page) => page.getByTestId('continue-learning').getByRole('link');

async function leavePythonDraft(page: Page) {
  await page.goto(python);
  const workshop = page.getByTestId('visual-workshop');
  for (const name of ['Run next line', 'Continue to Predict', '3', 'Continue to Interact',
    'Run to the end', 'Continue to Understand', 'Continue to Practise']) {
    await workshop.getByRole('button', { name, exact: true }).click();
  }
  await workshop.getByLabel('Edit Python code').fill(code);
}

test('My Learning resumes Practise with the exact unrun code and no duplicate XP', async ({ page, context }) => {
  await leavePythonDraft(page);
  await page.close();
  const reopened = await context.newPage();
  await reopened.goto('/my-learning');
  await reopened.reload();
  await expect(reopened.getByTestId('stat-xp')).toHaveText('40');
  await expect(continueLink(reopened)).toHaveAttribute('href', python + '#visual-practice');
  await continueLink(reopened).click();
  const workshop = reopened.getByTestId('visual-workshop');
  await expect(workshop.locator('[aria-current="step"]')).toContainText('Practise');
  await expect(workshop.getByLabel('Edit Python code')).toHaveValue(code);
  await expect(workshop.getByTestId('trace-output')).toHaveText('Waiting for print');
  await expect(workshop.getByRole('button', { name: 'Continue to Break' })).toBeDisabled();
  await expectNoHorizontalOverflow(reopened);
  await workshop.getByRole('button', { name: 'Run to the end' }).click();
  await expect(workshop.getByTestId('trace-output')).toHaveText('5');
  await expect(workshop.getByRole('button', { name: 'Continue to Break' })).toBeEnabled();
  await reopened.goto('/my-learning');
  await expect(reopened.getByTestId('stat-xp')).toHaveText('40');
});

test('the home resume link restores a guided simulation and its step gate', async ({ page }) => {
  const url = lessonUrl('ip-subnets') + '#guided-practice';
  await page.goto(url);
  const guide = page.locator('#guided-practice');
  const next = guide.getByTestId('ctrl-next');
  await next.click();
  await page.reload();
  await expect(guide.getByTestId('step-progress')).toContainText('Step 2 of');
  await expect(guide.getByTestId('ctrl-play')).toHaveAttribute('data-playing', 'false');
  while (await next.isEnabled()) await next.click();
  await guide.getByRole('button', { name: 'Continue to Predict' }).click();
  const prediction = predictOutcome(EXPERIMENT, makeText(subnets.strings));
  await guide.getByRole('button', { name: prediction.options[prediction.correct], exact: true }).click();
  await guide.getByRole('button', { name: 'Continue to Interact' }).click();
  const prefix = guide.getByTestId('subnet-exp-prefix');
  const advance = guide.getByRole('button', { name: 'Continue to Understand' });
  await expect(advance).toBeDisabled();
  await prefix.press('ArrowRight');
  await expect(prefix).toHaveValue('25');
  await expect(advance).toBeEnabled();

  await page.goto('/');
  await expect(continueLink(page)).toHaveAttribute('href', url);
  await continueLink(page).click();
  await expect(guide.locator('[aria-current="step"]')).toContainText('Interact');
  await expect(prefix).toHaveValue('25');
  await expect(guide.getByTestId('subnet-exp-status')).toHaveAttribute('data-status', 'exp.status.tooSmall');
  await advance.click();
  await expect(guide.locator('[aria-current="step"]')).toContainText('Understand');
});

test('unfinished quiz choices return without grading, then clear on submission', async ({ page }) => {
  await page.goto(python + '#quiz');
  const choice = (i: number, option: number) => page.getByTestId(`quiz-q-${i}-opt-${option}`);
  for (const option of variables.quiz[0]!.correct) await choice(0, option).check();
  await page.goto('/my-learning');
  await expect(page.getByTestId('stat-quizzes')).toHaveText('0');
  await expect(continueLink(page)).toHaveAttribute('href', python + '#quiz');
  await continueLink(page).click();
  for (const option of variables.quiz[0]!.correct) await expect(choice(0, option)).toBeChecked();
  await expect(page.getByTestId('quiz-submit')).toBeDisabled();
  await expect(page.getByTestId('lesson-quiz-history')).toHaveCount(0);
  for (const [i, question] of variables.quiz.entries()) {
    if (i > 0) for (const option of question.correct) await choice(i, option).check();
  }
  await page.getByTestId('quiz-submit').click();
  await expect(page.getByTestId('quiz-result')).toHaveAttribute('data-score', String(variables.quiz.length));
  await page.reload();
  await expect(page.getByTestId('lesson-quiz-history')).toContainText('1 attempt');
  await expect(page.getByTestId('quiz-submit')).toBeDisabled();
  await expect(page.getByTestId('quiz').locator('input:checked')).toHaveCount(0);
});

test('backups exclude private drafts and confirmed import and deletion clear them', async ({ page }, info) => {
  test.skip(info.project.name.includes('mobile'), 'file download covered on desktop');
  await leavePythonDraft(page);
  await page.goto('/my-learning');
  expect(await draftData(page)).toContain(marker);
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByTestId('export-progress').click()]);
  const backup = await download.path();
  expect(readFileSync(backup, 'utf8')).not.toContain(marker);
  await page.getByTestId('import-file').setInputFiles(backup);
  await expect(page.getByTestId('import-confirm')).toBeVisible();
  expect(await draftData(page)).toContain(marker);
  await page.getByTestId('import-replace').click();
  await expect(page.getByTestId('data-message')).toContainText('imported');
  expect(await draftData(page)).toBeNull();
  await expect(page.getByTestId('stat-xp')).toHaveText('40');

  await page.goto(python);
  await page.getByTestId('visual-workshop').getByRole('button', { name: 'Run next line' }).click();
  await page.goto('/my-learning');
  expect(await draftData(page)).not.toBeNull();
  await page.getByTestId('reset-progress').click();
  await page.getByTestId('reset-confirm-yes').click();
  await expect(page.getByTestId('data-message')).toContainText('deleted');
  expect(await draftData(page)).toBeNull();
  await page.reload();
  await expect(page.getByTestId('empty-state')).toBeVisible();
});

test('clearing a single draft is reversible until confirmation and preserves earned credit', async ({ page }) => {
  await leavePythonDraft(page);
  await page.goto('/my-learning');
  await expect(page.getByTestId('continue-learning')).toContainText('4 of 8 steps completed');
  await expect(continueLink(page)).toContainText('Resume from Step 5');
  await continueLink(page).click();
  const tools = page.getByTestId('practice-draft');
  const restart = tools.getByRole('button', { name: 'Start practice over' });
  await restart.click();
  await tools.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByLabel('Edit Python code')).toHaveValue(code);
  await restart.click();
  await tools.getByRole('button', { name: 'Clear draft' }).click();
  await expect(page.getByTestId('visual-workshop').locator('[aria-current="step"]')).toContainText('See');
  expect(await draftData(page)).toBeNull();
  await page.goto('/my-learning');
  await expect(page.getByTestId('stat-xp')).toHaveText('40');
  await expect(continueLink(page)).toHaveAttribute('href', python);
});
