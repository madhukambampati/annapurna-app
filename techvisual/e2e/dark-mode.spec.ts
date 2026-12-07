import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';
import { lessonUrl } from './urls';

/** QA audit TV-011: colour contrast must also pass in dark mode, including interactive states. */
test.use({ colorScheme: 'dark' });

const pages = ['/', '/labs', '/troubleshooting', '/career-paths', lessonUrl('rag'), lessonUrl('ai-agent-loop'), lessonUrl('open-a-website'), '/labs/kafka', '/troubleshooting/crashloopbackoff'];

for (const path of pages) {
  test(`dark mode has no accessibility violations: ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('main h1')).toBeVisible();
    await expectNoA11yViolations(page);
    await expectNoHorizontalOverflow(page);
  });
}

test('RAG ranking scores are readable in dark mode after retrieval', async ({ page }) => {
  await page.goto(lessonUrl('rag'));
  const score = page.locator('.rank-list__score').first();
  await score.scrollIntoViewIfNeeded();
  await expect(score).toBeVisible();
  await expectNoA11yViolations(page);
});
