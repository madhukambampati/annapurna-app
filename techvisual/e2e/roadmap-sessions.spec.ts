import { expect, test } from '@playwright/test';
import { STORAGE_KEYS } from '../src/lib/storage';
import { emptyProgress, SECTION_IDS } from '../src/platform/progress/model';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

for (const [path, id, title, following, count] of [
  ['security', 'controls', 'Secure web forms', 'Build environment', 20],
  ['devops', 'delivery', 'Networking basics', 'Containers', 17],
  ['ai-engineer', 'portfolio', 'Git and branches', 'Quality and cost', 16],
] as const) {
  test(path + ' shows one subject, what comes next and what can wait', async ({ page }) => {
    await page.goto('/career-paths/' + path + '#milestone-' + id);
    const step = page.locator('#milestone-' + id);
    const selected = step.getByLabel('Study one topic at a time');
    const visible = step.locator('.study-link:visible');
    const status = step.locator('.session-controls [role="status"]');
    await expect(selected).toBeVisible();
    await expect(selected).toHaveValue('0');
    await expect(status).toContainText(title);
    await expect(status).toContainText('Next topic · ' + following);
    const parts = await selected.locator('option').count();
    const all = await step.locator('.study-link').evaluateAll(nodes => nodes.map(a => a.getAttribute('href')));
    expect(all).toHaveLength(count);
    const visited = [];
    for (let part = 0; part < parts; part++) {
      if (part) await step.getByRole('button', { name: 'Next topic' }).click();
      await expect(selected).toHaveValue(String(part));
      const hrefs = await visible.evaluateAll(nodes => nodes.map(a => a.getAttribute('href')));
      expect(hrefs.length).toBeGreaterThanOrEqual(2);
      expect(hrefs.length).toBeLessThanOrEqual(5);
      visited.push(...hrefs);
      await expectNoHorizontalOverflow(page);
    }
    expect(visited).toEqual(all);
    await expect(step.locator('.study-order:visible')).toContainText('Later');
    await expect(status).toContainText('Up next for you · ' + title);
    await expect(step.getByRole('button', { name: 'Next topic' })).toBeDisabled();
    await step.getByRole('button', { name: 'Show all', exact: true }).click();
    await expect(visible).toHaveCount(count);
    await expect(step.getByRole('heading', { level: 3 })).toHaveCount(parts);
    await expect(step.getByRole('checkbox')).not.toBeChecked();
    await expect(page.getByTestId('guided-roadmap').getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
    if (path === 'security') await expectNoA11yViolations(page);
    await page.reload();
    await expect(selected).toHaveValue('0');
    await expectNoHorizontalOverflow(page);
  });
}

test('saved DevOps work opens Containers and keeps the header and selected topic in sync', async ({ page }) => {
  const p = emptyProgress();
  p.checklists['roadmap-devops'] = ['shell-git'];
  for (const id of ['open-a-website', 'ip-subnets', 'http-methods-status-codes']) {
    p.lessons[id] = { sections: [...SECTION_IDS] };
  }
  await page.goto('/career-paths/devops');
  await page.evaluate(({ key, value }) => localStorage.setItem(key, value), { key: STORAGE_KEYS.progress, value: JSON.stringify(p) });
  await page.reload();
  const step = page.locator('#milestone-delivery');
  await expect(step.getByLabel('Study one topic at a time')).toHaveValue('1');
  await expect(step.locator('.session-controls [role="status"]')).toContainText('Containers');
  const next = step.locator('[data-next=true] .study-link');
  await expect(next).toBeVisible();
  await expect(page.getByTestId('start-journey')).toHaveAttribute('href', (await next.getAttribute('href'))!);
  await expect(step.locator('option').first()).toContainText('Complete');
});

test('the test pyramid lab is in AI test planning and the RAG step contains only retrieval work', async ({ page }) => {
  await page.goto('/career-paths/ai-engineer#milestone-llm-api');
  const testing = page.locator('#milestone-llm-api');
  await testing.getByLabel('Study one topic at a time').selectOption('2');
  await expect(testing.locator('.session-controls [role="status"]')).toContainText('Test planning');
  await expect(testing.locator('a[href="/labs/test-pyramid"]')).toBeVisible();
  const retrieval = page.locator('#milestone-retrieval');
  await retrieval.locator('summary').first().click();
  await expect(retrieval.locator('.study-link:visible')).toHaveCount(3);
  await expect(retrieval.locator('a[href="/labs/test-pyramid"]')).toHaveCount(0);
  await expect(retrieval.locator('a[href="/projects/rag-assistant"]')).toBeVisible();
});
