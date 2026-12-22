import { test, expect } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';
import { tracks } from '../src/programming/courses/all';
import { LANGUAGE_COURSES, CHECKPOINTS, listFor } from '../src/programming/catalogue';
import { codingList, phases, unitLink } from '../src/programming/progression';
import { sampleAnswer } from '../src/programming/challenges';
import { projectTests } from '../src/programming/projectTests';
import { emptyProgress } from '../src/platform/progress/model';

for (const { id, name } of LANGUAGE_COURSES) {
  const track = tracks[id];
  const topic = track.topics.find(t => t.alternatives?.length)!;
  test(name + ' separates practice and completion, then runs a new problem in the first module', async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto(unitLink(id, 'start-1'));
    await expect(page.locator('.read-code').first()).toContainText('How to read the code');
    await page.getByRole('link', { name: /Edit this example/ }).click();
    await page.getByRole('button', { name: 'Run code', exact: true }).click();
    await expect(page.locator('pre.coding-feedback')).toContainText('Output');
    await page.getByRole('button', { name: 'Start with a blank editor' }).click();
    await expect(page.getByLabel('Your code', { exact: true })).toHaveValue('');
    await page.getByRole('link', { name: /^Return to / }).click();
    await page.getByRole('link', { name: /Open writing task/ }).click();
    await expect(page.getByRole('heading', { name: 'Pack an order' })).toBeVisible();
    const input = page.getByRole('textbox', { name: 'Your code from line 2' });
    const check = page.getByRole('button', { name: 'Run tests' });
    await expect(input).toHaveValue('');
    await input.fill(sampleAnswer(id, 'rate').replace('units * 3', '12'));
    await check.click();
    await expect(page.getByText('1 of 4 tests passed.')).toBeVisible();
    await input.fill(sampleAnswer(id, 'rate'));
    await check.click();
    await expect(page.getByText('4 of 4 tests passed.')).toBeVisible();
    await page.reload();
    await expect(input).toHaveValue('');
    await expect(page.getByText(/1 of 4 tasks passed/)).toBeVisible();
    await page.goto(unitLink(id, 'editor') + '&practice=shift');
    await input.fill(sampleAnswer(id, 'shift'));
    await check.click();
    await expect(page.getByText('4 of 4 tests passed.')).toBeVisible();
    await expect(page.getByText(/1 of 4 tasks passed/)).toBeVisible();
    await expectNoHorizontalOverflow(page);
    if (id === 'python') await expectNoA11yViolations(page);
  });

  test(name + ' guides one idea at a time, locks the prediction and recognises a different repair', async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto(unitLink(id, topic.id));
    const guide = page.getByTestId('worked-example');
    await expect(guide).toContainText(topic.guide[0]);
    await guide.getByRole('button', { name: 'One step at a time' }).click();
    await guide.getByRole('button', { name: 'Next step' }).click();
    await expect(guide).toContainText(topic.guide[1]);
    await expectNoHorizontalOverflow(page);
    if (id === 'javascript') await expectNoA11yViolations(page);
    const practice = page.getByTestId('topic-practice');
    await practice.getByTestId('prediction-1').click();
    await expect(practice.getByRole('status')).toContainText(topic.hint);
    await practice.getByTestId('prediction-0').click();
    await expect(practice.getByTestId('prediction-1')).toBeDisabled();
    await practice.getByRole('button', { name: /Compare cases/ }).click();
    const finish = practice.getByRole('button', { name: 'Run to end' });
    await finish.click();
    await practice.getByRole('group', { name: 'Input cases' }).getByRole('button').nth(1).click();
    await finish.click();
    await practice.getByRole('button', { name: /Debug the code/ }).click();
    const replacement = practice.getByLabel('Replacement code');
    await replacement.fill(topic.alternatives![0]!);
    await practice.getByRole('button', { name: 'Check all cases' }).click();
    await expect(practice).toContainText('Your version is accepted');
    await expect(page.getByText(/Workshop complete/)).toBeVisible();
    await expectNoHorizontalOverflow(page);
    await page.reload();
    await expect(practice.getByTestId('prediction-0')).toHaveAttribute('aria-pressed', 'true');
    await expect(practice.getByTestId('prediction-1')).toBeDisabled();
  });

  test(name + ' distinguishes the beginner goal from the full course and includes local tests', async ({ page }) => {
    await page.goto(unitLink(id, 'start-1'));
    const p = emptyProgress();
    p.checklists[listFor(id)] = [...CHECKPOINTS];
    const beginner = track.topics.filter(t => t.level === 'Beginner');
    p.checklists[codingList(id)] = beginner.flatMap(t => phases.map(phase => phase + '-' + t.id));
    await page.evaluate(data => localStorage.setItem('techvisual.progress.v2', JSON.stringify(data)), p);
    await page.goto(unitLink(id, beginner.at(-1)!.id));
    await expect(page.getByTestId('beginner-goal')).toContainText('You can stop here');
    await expect(page.locator('.course-overview')).not.toContainText('Course complete');
    await page.goto(unitLink(id, 'project'));
    await expect(page.getByRole('heading', { name: 'Run your first local check' })).toBeVisible();
    await expect(page.locator('.build-steps li')).toHaveCount(track.project.preparation.length);
    const file = projectTests(id, track.project);
    const downloaded = page.waitForEvent('download');
    await page.getByRole('link', { name: 'Download ' + file.filename, exact: true }).click();
    expect((await downloaded).suggestedFilename()).toBe(file.filename);
    await expectNoHorizontalOverflow(page);
    if (id === 'typescript') await expectNoA11yViolations(page);
    await page.goto(unitLink(id, 'assessment'));
    await expect(page.getByText(/Foundations · /)).toHaveCount(2);
    await expect(page.getByText(/Apply it · /)).toHaveCount(2);
  });
}

for (const { id, name } of LANGUAGE_COURSES) {
  test(name + ' offers a one-line experiment from step one without skipping the trace', async ({ page }) => {
    const opening = tracks[id].topics[0]!;
    await page.goto('/programming/' + id);
    const heading = page.locator('#program-heading');
    await expect(heading).toHaveText('Step 1 · What is programming? ' + opening.title);
    await page.getByTestId('prediction-0').click();
    await page.getByRole('link', { name: 'Write your first line →' }).click();
    const code = page.getByRole('textbox', { name: 'Your code', exact: true });
    await expect(code).toHaveValue(/^[^\n]*"Hello"[^\n]*$/);
    await code.fill((await code.inputValue()).replace('Hello', 'Open'));
    await page.getByRole('button', { name: 'Run code', exact: true }).click();
    await expect(page.locator('pre.coding-feedback')).toHaveText('Output Open');
    await expect(page.locator('.eyebrow').filter({ hasText: 'Practice interpreter' })).toContainText('0 of 4 tasks passed');
    await page.getByRole('link', { name: /^Return to / }).click();
    await expect(page).toHaveURL(unitLink(id, opening.id));
    await expect(page.locator('.topic-tabs [aria-current=step]')).toHaveText('Trace & compare');
    await page.reload();
    await expect(page.locator('.topic-tabs [aria-current=step]')).toHaveText('Trace & compare');
    const browse = page.getByRole('button', { name: /Browse course outline/ });
    if (await browse.isVisible()) await browse.click();
    const outline = page.getByRole('navigation', { name: 'Course outline' });
    const numbered = await outline.locator('a:has(.course-task)').allTextContents();
    expect(numbered).toHaveLength(tracks[id].topics.length + 5);
    numbered.forEach((item, i) => expect(item).toContain('Step ' + (i + 1) + ' · '));
    await outline.getByRole('searchbox').fill('comments');
    const comments = tracks[id].topics.find(t => t.id === 'first-comments')!;
    const caption = 'Step ' + (tracks[id].topics.indexOf(comments) + 1) + ' · Comments and syntax ' + comments.title;
    const link = outline.locator('a[href$="unit=first-comments"]');
    await expect(link).toContainText(caption);
    await link.click();
    await expect(heading).toHaveText(caption);
    await expectNoHorizontalOverflow(page);
  });
}

test('Python requires list, tuple and set practice before the beginner stopping point', async ({ page }) => {
  const p = emptyProgress();
  p.checklists[listFor('python')] = [...CHECKPOINTS];
  const core = ['list-copy', 'tuple-unpacking', 'sets'];
  const beginner = tracks.python.topics.filter(t => t.level === 'Beginner');
  expect(beginner.map(t => t.id)).toEqual(expect.arrayContaining([...core, 'elif', 'error-messages']));
  p.checklists[codingList('python')] = beginner.filter(t => !core.includes(t.id)).flatMap(t => phases.map(phase => phase + '-' + t.id));
  await page.goto('/programming');
  await page.evaluate(data => localStorage.setItem('techvisual.progress.v2', JSON.stringify(data)), p);
  await page.goto(unitLink('python', 'enumerate'));
  const goal = page.getByTestId('beginner-goal');
  await expect(goal).not.toContainText('You can stop here');
  await goal.getByRole('link', { name: /Lists, append and copying/ }).click();
  await expect(page).toHaveURL(unitLink('python', 'list-copy'));
  await expect(page.locator('#program-heading')).toContainText('Lists, append and copying');
});

test('the current programming course links back to the relevant study step without following it', async ({ page }) => {
  await page.goto('/programming');
  const p = { ...emptyProgress(), studyPath: 'ai-engineer', careerPath: 'qa-engineer' };
  await page.evaluate(data => localStorage.setItem('techvisual.progress.v2', JSON.stringify(data)), p);
  const back = page.getByRole('link', { name: /Back to AI Engineer/ });
  await page.goto('/programming/rust');
  await expect(page.locator('#program-heading')).toBeVisible();
  await expect(back).toHaveCount(0);
  await page.goto('/programming/python');
  await expect(back).toHaveAttribute('href', '/career-paths/ai-engineer#milestone-python');
  await back.click();
  await expect(page.getByTestId('follow-path')).toHaveAttribute('aria-pressed', 'false');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('techvisual.progress.v2')!).careerPath)).toBe('qa-engineer');
});
