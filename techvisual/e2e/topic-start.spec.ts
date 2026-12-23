import { expect, test } from '@playwright/test';
import { courseSteps } from '../src/data/journey';
import { TOPIC_START } from '../src/data/topicStart';
import { TOPICS } from '../src/data/topics';
import { lessonPath } from '../src/lessons/registry';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

for (const topic of TOPICS) {
  test(`${topic.name} is one numbered course with a single place to start`, async ({ page }) => {
    const steps = courseSteps(topic.id);
    const first = steps[0]!;
    await page.goto(`/learn/${topic.id}`);
    const start = page.getByTestId('topic-start');
    await expect(start).toContainText(`${steps.length} steps · about`);
    await expect(start).toContainText(`0 of ${steps.length} steps complete`);
    await expect(start.locator('.btn')).toHaveCount(1);
    await expect(start.locator('.btn')).toHaveAttribute('href', lessonPath(first.prep[0] ?? first.lesson));
    const list = page.getByRole('region', { name: `All ${steps.length} steps, in order` });
    await expect(list.getByRole('heading', { name: /^Step \d+ · / })).toHaveText(steps.map((s, i) => `Step ${i + 1} · ${s.lesson.title}`));
    await expect(list.getByRole('heading', { name: /^Part \d+ · / })).toHaveCount(TOPIC_START[topic.id]!.parts?.length ?? 0);
    for (const [i, { prep }] of steps.entries()) {
      const background = list.locator('.course-steps > li').nth(i).locator('.course-background');
      await expect(background).toHaveCount(prep.length ? 1 : 0);
      if (prep.length) await expect(background.locator('ul a')).toHaveText(prep.map(l => l.title));
    }
    await expectNoHorizontalOverflow(page);
    await expectNoA11yViolations(page);
  });
}

test('a course tracks steps, keeps background separate and resumes at the first gap', async ({ page }) => {
  const steps = courseSteps('docker');
  const [linux] = steps[0]!.prep;
  const finish = (ids: string[]) => page.evaluate((ids) => {
    const key = 'techvisual.progress.v2';
    const p = JSON.parse(localStorage.getItem(key)!);
    for (const id of ids) p.lessons[id] = { sections: ['analogy', 'explanation', 'diagram', 'experiment', 'breakIt', 'interview', 'quiz'], completedAt: '2026-12-23T00:00:00.000Z' };
    localStorage.setItem(key, JSON.stringify(p));
  }, ids);
  await page.goto('/learn/docker');
  const start = page.getByTestId('topic-start');
  await start.getByRole('link', { name: 'Go to Step 1' }).click();
  await expect(page.locator('.study-banner')).toContainText('Step 1 of 5');
  await page.locator('.study-banner a').click();
  await start.locator('.btn').click();
  await expect(page.locator('.study-banner')).toContainText('Background for step 1');
  // Leave the lesson first: it saves its own copy of progress while open.
  await page.goto('/learn/docker');
  await expect(start).toContainText('0 of 5 steps complete');
  await finish([linux!.id, steps[0]!.lesson.id]);
  await page.goto('/learn/docker');
  await expect(start).toContainText('Continue here');
  await expect(start).toContainText('1 of 5 steps complete');
  await expect(start.locator('.btn')).toHaveText(`Continue Step 2 · ${steps[1]!.lesson.title} →`);
  await expect(page.locator('.course-background')).toContainText('✓ Complete');
  await finish(steps.map(s => s.lesson.id));
  await page.goto('/learn/docker');
  await expect(start).toContainText('All steps complete');
  await expect(start).toContainText('5 of 5 steps complete');
});
