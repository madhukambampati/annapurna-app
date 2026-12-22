import { expect, test, type Page } from '@playwright/test';
import { emptyProgress } from '../src/platform/progress/model';
import { tracks } from '../src/programming/courses/all';
import { unitLink } from '../src/programming/progression';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

const javascript = tracks.javascript;
const unit = (id: string) => unitLink('javascript', id);

async function expectUnit(page: Page, id: string, title: string) {
  await expect(page.locator('#program-heading')).toContainText(title);
  // The outline is collapsed on mobile, but the active link must still be correct.
  await expect(page.locator('#units a[aria-current="step"]')).toHaveAttribute('href', unit(id));
}

test('JavaScript starts with six guided workshops and continues to the original cart module', async ({ page }) => {
  test.setTimeout(120_000);
  const first = javascript.topics.filter(topic => topic.id.startsWith('first-'));
  expect(first.map(topic => topic.id)).toEqual(['first-instructions', 'first-hello', 'first-hosts', 'first-execution', 'first-comments', 'first-input']);
  await page.goto('/programming/javascript');
  const practice = page.getByTestId('topic-practice');
  const button = (name: string) => practice.getByRole('button', { name, exact: true });
  const stage = page.locator('.topic-tabs button[aria-current="step"]');
  for (const [index, topic] of first.entries()) {
    await expectUnit(page, topic.id, topic.title);
    await expect(stage).toContainText('Predict');
    await expect(page.getByTestId('worked-example')).toContainText(topic.guide[0]);
    await expectNoHorizontalOverflow(page);
    if (!index) await expectNoA11yViolations(page);
    await practice.getByTestId('prediction-0').click();
    await button('Compare cases →').click();
    if (!index) {
      await page.reload();
      await expectUnit(page, topic.id, topic.title);
    }
    await expect(stage).toContainText('Trace & compare');
    for (const sample of [0, 1]) {
      if (sample) await practice.getByRole('group', { name: 'Input cases' }).getByRole('button').nth(sample).click();
      await button('Run to end').click();
      await expect(practice.getByTestId('code-output')).toHaveText(topic.run(sample, false).result);
      if (!sample) await expect(button('Debug the code →')).toHaveCount(0);
    }
    await button('Debug the code →').click();
    await expect(stage).toContainText('Debug & fix');
    await practice.getByLabel('Replacement code').fill(topic.repair[1]);
    await button('Check all cases').click();
    await expect(practice).toContainText('Repair verified');
    await practice.getByRole('link', { name: /Continue to the next activity/ }).click();
  }
  await expect(page).toHaveURL(unit('start-1'));
  await expectUnit(page, 'start-1', 'update a shopping cart');
  await expect(page.getByTestId('code-activity')).toHaveAttribute('data-stage', '0');
  await page.goto('/programming/javascript');
  await expectUnit(page, 'start-1', 'update a shopping cart');
});

test('JavaScript resumes pre-expansion checkpoints without moving old credit onto new workshops', async ({ page }) => {
  // Keep the historic keys literal so renaming a checkpoint cannot silently update this fixture.
  const legacy = emptyProgress();
  legacy.checklists['programming-javascript'] = ['module-1-predict', 'module-1-trace'];
  legacy.checklists['course-javascript'] = ['predict-string-positions', 'trace-string-positions', 'repair-string-positions'];
  await page.goto('/programming');
  await page.evaluate(data => localStorage.setItem('techvisual.progress.v2', JSON.stringify(data)), legacy);
  await page.goto('/programming/javascript');
  await expectUnit(page, 'start-1', 'update a shopping cart');
  await expect(page.getByTestId('code-activity')).toHaveAttribute('data-stage', '2');
  await page.goto(unit('string-positions'));
  await expectUnit(page, 'string-positions', 'Read part of a string');
  await expect(page.getByText(/Workshop complete/)).toBeVisible();
  await page.goto(unit('first-instructions'));
  await expect(page.getByTestId('prediction-0')).toBeEnabled();
  await expect(page.getByText(/Workshop complete/)).toHaveCount(0);
});

test('JavaScript practice projects have separate downloads and independent saved checks', async ({ page }) => {
  test.setTimeout(90_000);
  const projects = javascript.projects ?? [];
  expect(projects.map(p => p.id)).toEqual(['interactive-calculator', 'to-do-list', 'quiz-app', 'weather-dashboard', 'shopping-cart']);
  const checks = page.locator('.project-checks input');
  const complete = page.getByText('Project checklist complete.', { exact: true });
  for (const [index, project] of projects.entries()) {
    const id = 'project-' + project.id;
    await page.goto(unit(id));
    await expectUnit(page, id, project.title);
    await expect(checks).toHaveCount(project.checks.length);
    await expect(page.locator('.project-checks input:checked')).toHaveCount(0);
    await expect(complete).toHaveCount(0);
    await expectNoHorizontalOverflow(page);
    for (const filename of [project.filename, 'checks.mjs']) {
      const link = page.getByRole('link', { name: 'Download ' + filename, exact: true });
      const source = await link.getAttribute('href');
      expect(decodeURIComponent(source!.split(',').slice(1).join(','))).toEqual(
        filename === 'checks.mjs' ? project.tests : project.starter,
      );
      const download = page.waitForEvent('download');
      await link.click();
      expect((await download).suggestedFilename()).toBe(filename);
    }
    if (!index) {
      for (const box of await checks.all()) await box.check();
      await expect(complete).toBeVisible();
      await page.reload();
      await expect(complete).toBeVisible();
    }
  }
  await page.goto(unit('project'));
  await expectUnit(page, 'project', javascript.project.title);
  await expect(page.locator('.project-checks input:checked')).toHaveCount(0);
  await checks.first().check();
  await page.reload();
  await expect(checks.first()).toBeChecked();
  await expect(complete).toHaveCount(0);
  await page.goto(unit('project-interactive-calculator'));
  await expect(complete).toBeVisible();
  await page.goto(unit('project-to-do-list'));
  await expectUnit(page, 'project-to-do-list', projects[1]!.title);
  await expect(page.locator('.project-checks input:checked')).toHaveCount(0);
});
