import { expect, test } from '@playwright/test';
import { TOPICS } from '../src/data/topics';
import { orderedTopicLessons } from '../src/data/sequence';
import { lessonPath } from '../src/lessons/registry';

for (const topic of TOPICS) {
  test(`${topic.name} points beginners to its first lesson`, async ({ page }) => {
    const lessons = orderedTopicLessons(topic.id);
    const first = lessons[0]!;
    await page.goto(`/learn/${topic.id}`);
    const start = page.getByTestId('topic-start');
    const firstLink = start.getByRole('link', { name: `First lesson: ${first.title}` });
    await expect(firstLink).toHaveAttribute('href', lessonPath(first));
    const list = page.getByRole('region', { name: 'Lessons in learning order' });
    await expect(list.getByTestId(/^lesson-card-/)).toHaveCount(lessons.length);
    await expect(list.getByTestId(/^lesson-card-/).first()).toHaveAttribute('data-testid', `lesson-card-${first.id}`);
  });
}
