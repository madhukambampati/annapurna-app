import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';
import { tracks } from '../src/programming/courses/all';
import { LANGUAGE_COURSES, MODULE_COUNT } from '../src/programming/catalogue';
import { workshopConcept } from '../src/programming/lessonConcepts';
import { challenges, sampleAnswer } from '../src/programming/challenges';
import { codingTasks, unitLink } from '../src/programming/progression';

for (const { id, name } of LANGUAGE_COURSES) {
  const track = tracks[id];
  test(name + ' workshop requires practice on two cases and a typed repair', async ({ page }) => {
    test.setTimeout(90_000);
    const topic = track.topics.find(t => t.id.includes('string'))!;
    const target = unitLink(id, topic.id);
    const step = track.topics.indexOf(topic) + MODULE_COUNT + 1;
    const heading = 'Step ' + step + ' · ' + workshopConcept(id, topic) + ' ' + topic.title;
    await page.goto(target);
    await expect(page.locator('#program-heading')).toHaveText(heading);
    await expectNoHorizontalOverflow(page);
    const activities = page.getByTestId('topic-practice');
    const button = (text: string) => activities.getByRole('button', { name: text, exact: true });
    await page.getByTestId('prediction-1').click();
    await expect(button('Compare cases →')).toHaveCount(0);
    await page.getByTestId('prediction-0').click();
    await button('Compare cases →').click();
    await button('Next line').click();
    await expect(activities.locator('li[aria-current="step"]')).toHaveCount(1);
    await button('Run to end').click();
    await expect(activities.getByTestId('code-output')).toHaveText(topic.run(0, false).result);
    await expect(button('Debug the code →')).toHaveCount(0);
    await activities.getByRole('group', { name: 'Input cases' }).getByRole('button').nth(1).click();
    await button('Run to end').click();
    await expect(activities.getByTestId('code-output')).toHaveText(topic.run(1, false).result);
    await button('Debug the code →').click();
    await page.reload();
    const replacement = page.getByLabel('Replacement code');
    await expect(replacement).toHaveValue(topic.repair[0]);
    await button('Check all cases').click();
    await expect(activities).toContainText('unchanged');
    await replacement.fill(topic.repair[1]);
    await button('Check all cases').click();
    await expect(activities).toContainText('Repair verified');
    await expect(activities.locator('.case-results li')).toHaveCount(topic.samples.length);
    await expectNoHorizontalOverflow(page);
    if (id === 'java') await expectNoA11yViolations(page);
    await activities.getByRole('link', { name: /Continue to the next/ }).click();
    await expect(page).not.toHaveURL(target);
    await page.goBack();
    await expect(page.locator('#program-heading')).toHaveText(heading);
    await expect(page.getByText(/Workshop complete/)).toBeVisible();
    await page.goto('/my-learning');
    await expect(page.locator('#coding-heading + ul')).toContainText('1 of ' + track.topics.length + ' topic workshops');
  });

  test(name + ' runs manual challenges privately and saves project and assessment records', async ({ page, baseURL }) => {
    test.setTimeout(100_000);
    const foreign: string[] = [];
    const marker = 'localOnlyCode472';
    page.on('request', request => {
      if (request.url().startsWith('data:')) return;
      if (new URL(request.url()).origin !== new URL(baseURL!).origin || request.method() !== 'GET' || request.url().includes(marker)) foreign.push(request.url());
    });
    await page.goto(unitLink(id, 'editor'));
    const run = page.getByRole('button', { name: 'Run code', exact: true });
    await run.click();
    await expect(page.getByRole('status').filter({ hasText: 'Output' })).toBeVisible();
    const editor = page.getByRole('textbox', { name: 'Your code' });
    await editor.fill('fetch("' + marker + '")');
    await run.click();
    await expect(page.locator('pre.try-again')).toContainText('Line 1');
    await expectNoHorizontalOverflow(page);
    if (id === 'python') await expectNoA11yViolations(page);
    for (const task of codingTasks) {
      await page.getByRole('button', { name: challenges[task].title, exact: true }).click();
      await editor.fill(sampleAnswer(id, task));
      await page.getByRole('button', { name: 'Run tests' }).click();
      await expect(page.getByText('4 of 4 tests passed.')).toBeVisible();
    }
    await page.getByRole('link', { name: /Start the portfolio/ }).click();
    const download = page.waitForEvent('download');
    await page.getByRole('link', { name: 'Download ' + track.project.filename }).click();
    expect((await download).suggestedFilename()).toBe(track.project.filename);
    const checks = page.locator('.project-checks input');
    for (const checkbox of await checks.all()) await checkbox.check();
    await page.reload();
    await expect(page.getByText('Project checklist complete.')).toBeVisible();
    await page.getByRole('link', { name: /Take the course assessment/ }).click();
    const submit = page.getByTestId('quiz-submit');
    await expect(submit).toBeDisabled();
    for (let index = 0; index < 8; index++) await page.getByTestId('quiz-q-' + index + '-opt-0').check();
    await submit.click();
    await expect(page.getByTestId('quiz-result')).toHaveAttribute('data-score', '8');
    await expectNoHorizontalOverflow(page);
    await page.goto('/my-learning');
    await expect(page.getByTestId('assessment-history-coding-' + id)).toContainText('8 of 8');
    await expect(page.locator('#coding-heading + ul')).toContainText('4 of 4 coding tasks · Project checked · Assessment passed');
    expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(marker);
    expect(foreign).toEqual([]);
  });
}

test('topic search in the outline and deep links also work on a phone', async ({ page }) => {
  await page.goto('/programming/java');
  const toggle = page.getByRole('button', { name: /Browse course outline/ });
  await expect(page.locator('#program-heading')).toBeVisible();
  if (await toggle.isVisible()) await toggle.click();
  await page.getByLabel('Find a topic').fill('constructor');
  await expect(page.locator('#units a[href$="unit=constructors"]')).toBeVisible();
  await page.getByLabel('Find a topic').fill('overload');
  await page.getByRole('navigation', { name: 'Course outline' }).getByRole('link', { name: /overload/i }).click();
  await expect(page).toHaveURL(unitLink('java', 'method-overloading'));
  await expect(page.locator('#program-heading')).toContainText(/overload/i);
  await expectNoHorizontalOverflow(page);
});
