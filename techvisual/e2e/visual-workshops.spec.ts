import { expect, test, type Page } from '@playwright/test';
import { ACTIVITIES } from '../src/lesson-kit/beginner/activities';
import { PILOT_LESSONS } from '../src/lesson-kit/beginner/pilots';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';
import { lessonUrl } from './urls';

async function openWorkshop(page: Page, id: string) {
  await page.goto(lessonUrl(id));
  const workshop = page.getByTestId('visual-workshop');
  await expect(workshop).toBeVisible();
  return workshop;
}

test('all ten workshops are discoverable from Learn', async ({ page }) => {
  await page.goto('/learn');
  const catalogue = page.getByRole('region', { name: 'Start with a visual workshop' });
  await expect(catalogue.getByRole('link')).toHaveCount(10);
  for (const id of PILOT_LESSONS) await expect(catalogue.locator(`a[href="${lessonUrl(id)}"]`)).toBeVisible();
});

test('Python beginner changes and checks real output, breaks a loop and repairs it', async ({ page }) => {
  const work = await openWorkshop(page, 'control-flow-functions');
  const next = (label: string) => work.getByRole('button', { name: `Continue to ${label}` }).click();
  await work.getByRole('button', { name: 'Run next line' }).click();
  await expect(work.getByTestId('trace-memory')).toContainText('total0');
  await expect(work.getByTestId('trace-output')).toHaveText('Waiting for print');
  await next('Predict');
  await work.getByRole('button', { name: 'Four', exact: true }).click();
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
  await expect(work.getByTestId('trace-memory')).toContainText('apples2');
  await next('Predict');
  await work.getByRole('button', { name: '3', exact: true }).click();
  await next('Interact');
  await play();
  await expect(work.getByTestId('trace-output')).toHaveText('3');
  await next('Understand');
  await next('Practise');
  const editor = work.getByLabel('Edit Python code');
  await editor.fill('apples = 4\napples = apples + 1\nprint(apples)');
  await play();
  await expect(work.getByTestId('trace-output')).toHaveText('5');
  await next('Break');
  await work.getByRole('button', { name: 'Load broken code' }).click();
  await play();
  await expect(work.getByTestId('trace-caption')).toContainText('cannot add text and a number');
  await expectNoHorizontalOverflow(page);
  await next('Fix');
  await editor.fill('apples = 2\napples = apples + 1\nprint(apples)');
  await play();
  await expect(work.getByTestId('trace-output')).toHaveText('3');
  await next('Validate');
  await work.getByRole('button', { name: 'apples = apples + 1', exact: true }).click();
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
    await run();
    await expect(work.getByTestId('workshop-result')).not.toHaveText(failed);
    await next('Validate');
    await work.getByRole('button', { name: activity.validate.options[activity.validate.correct], exact: true }).click();
    await expect(work.getByRole('link', { name: 'Take the lesson quiz' })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });
}

test('the lab starter runs a simulation and the roadmap opens a milestone', async ({ page }) => {
  await page.goto('/labs/inference-serving');
  await page.getByTestId('lab-starter-action').click();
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
