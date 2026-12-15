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

test('network packet labels keep full contrast from their first frame', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(lessonUrl('open-a-website'));
  const label = page.locator('.workshop-packet').first();
  await expect(label).toHaveText('Website name');
  // Replay and freeze the very first frame. A normal axe scan can finish
  // after the short animation and only see the final state.
  await label.evaluate(node => {
    node.classList.remove('workshop-packet');
    node.getBoundingClientRect();
    node.classList.add('workshop-packet');
    for (const animation of node.getAnimations()) {
      animation.pause();
      animation.currentTime = 0;
    }
  });
  await expect(label).toHaveCSS('opacity', '1');
  await expectNoA11yViolations(page);
});
