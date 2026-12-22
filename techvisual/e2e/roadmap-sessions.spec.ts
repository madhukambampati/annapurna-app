import { expect, test } from '@playwright/test';
import { journey } from '../src/data/journey';
import { findStudyLink } from '../src/data/studyLinks';
import { STORAGE_KEYS } from '../src/lib/storage';
import { emptyProgress, SECTION_IDS } from '../src/platform/progress/model';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

for (const path of ['security', 'devops', 'ai-engineer']) {
  test(path + ' lists every topic in order on the closed page and one practice task per group', async ({ page }) => {
    const { topics, steps } = journey(path, emptyProgress());
    await page.goto('/career-paths/' + path);
    const guide = page.getByTestId('guided-roadmap');
    const cards = guide.locator('[data-step]');
    await expect(cards).toHaveCount(topics.length);
    for (const [i, topic] of topics.entries()) {
      const summary = cards.nth(i).locator('summary').first();
      await expect(summary).toContainText(`Step ${i + 1}. ${topic.title}`);
      await expect(summary).toContainText(topic.about);
      // Only the current step starts open. The map opens the others.
      if (i) {
        await guide.locator('.milestone-map button').nth(i).click();
        await expect(summary).toBeFocused();
      }
      const links = cards.nth(i).locator('.study-order .study-link');
      await expect(links.first()).toBeVisible();
      expect(await links.evaluateAll(nodes => nodes.map(a => a.getAttribute('href'))))
        .toEqual(topic.resources.map(key => findStudyLink(key)!.url));
      await expectNoHorizontalOverflow(page);
    }
    await expect(guide.locator('.milestone-practice input[type="checkbox"]')).toHaveCount(steps.length);
    await expect(guide.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
    await expectNoA11yViolations(page);
  });
}

test('saved DevOps work opens Docker and keeps the header and step in sync', async ({ page }) => {
  const p = emptyProgress();
  p.checklists['roadmap-devops'] = ['shell-git'];
  for (const id of ['open-a-website', 'ip-subnets', 'http-methods-status-codes']) {
    p.lessons[id] = { sections: [...SECTION_IDS] };
  }
  await page.goto('/career-paths/devops');
  await page.evaluate(({ key, value }) => localStorage.setItem(key, value), { key: STORAGE_KEYS.progress, value: JSON.stringify(p) });
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Step 5 · Docker' })).toBeVisible();
  await expect(page.getByTestId('guided-roadmap')).toContainText('4 of 12 steps complete');
  const next = page.locator('#milestone-delivery-2 [data-next=true] .study-link');
  await expect(next).toBeVisible();
  await expect(page.getByTestId('start-journey')).toHaveAttribute('href', (await next.getAttribute('href'))!);
  await expect(page.locator('[data-step="delivery-1"] summary')).toContainText('Complete');
});

test('extra lessons are marked, keep their links and never change the step percentage', async ({ page }) => {
  await page.goto('/career-paths/devops#milestone-delivery-6');
  const step = page.locator('#milestone-delivery-6');
  await expect(step).toHaveAttribute('open', '');
  const extra = step.getByTestId('step-extra');
  await expect(extra).toContainText('You can finish this step without these.');
  await expect(extra).toContainText('completion criteria');
  await expect(step.getByRole('checkbox', { name: 'Mark Steps 4–9 complete' })).not.toBeChecked();
  await extra.getByRole('link', { name: 'Terraform state and locking' }).click();
  await expect(page).toHaveURL(/\/learn\/.*terraform/);
  await page.goBack();
  await expect(page.getByTestId('guided-roadmap').getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
});

test('the test pyramid lab is in API testing and the RAG step contains only retrieval work', async ({ page }) => {
  await page.goto('/career-paths/ai-engineer#milestone-llm-api-3');
  await expect(page.locator('#milestone-llm-api-3 a[href="/labs/test-pyramid"]')).toBeVisible();
  const retrieval = page.locator('#milestone-retrieval');
  await retrieval.locator('summary').first().click();
  await expect(retrieval.locator('.study-order .study-link:visible')).toHaveCount(3);
  await expect(retrieval.locator('a[href="/labs/test-pyramid"]')).toHaveCount(0);
  await expect(retrieval.locator('a[href="/projects/rag-assistant"]')).toBeVisible();
});

test('details, badge criteria and sources stay below the steps and open from their links', async ({ page }) => {
  await page.goto('/career-paths/devops');
  const more = page.getByTestId('path-more');
  await expect(more).not.toHaveAttribute('open', '');
  await more.locator('summary').first().click();
  await more.getByRole('link', { name: /What counts toward finishing this path/ }).click();
  await expect(page.locator('#completion-heading')).toBeInViewport();
  await expectNoA11yViolations(page);
  await expectNoHorizontalOverflow(page);
  await page.goto('/career-paths/ai-engineer#roadmap-badge');
  await expect(more).toHaveAttribute('open', '');
  await expect(page.locator('#roadmap-badge')).toBeInViewport();
});
