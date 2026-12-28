import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

test('the three personal pages remain outside the sitemap and retain noindex', async ({ page, request }) => {
  const xml = await (await request.get('/sitemap.xml')).text();
  for (const path of ['/my-learning', '/search', '/help']) {
    expect(xml).not.toContain(path + '</loc>');
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    expect(await response!.text()).toContain('name="robots" content="noindex"');
    await expect(page.locator('#root h1')).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  }
});

test('a missing page can search from its body using Enter or the search button', async ({ page }) => {
  for (const term of ['DNS', 'Docker']) {
    await page.goto('/nonexistent-page-123');
    const main = page.getByRole('main');
    const input = main.getByRole('searchbox', { name: 'Search lessons, labs and career paths' });
    await input.fill(term);
    if (term === 'DNS') await input.press('Enter');
    else await main.getByRole('button', { name: 'Search', exact: true }).click();
    await expect(page).toHaveURL(/\/search$/);
    await expect(page.getByTestId('search-input')).toHaveValue(term);
    await expect(page.getByTestId('search-results')).toContainText(term);
  }
});

test('unknown pages offer three beginner roadmaps and keep the recovery links', async ({ page }) => {
  await page.goto('/nonexistent-page-123');
  const section = page.getByTestId('not-found');
  await expect(section.getByRole('heading', { name: 'Try a beginner roadmap' })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  for (const path of ['/', '/search', '/career-paths', '/learn', '/programming', '/my-learning']) {
    await expect(section.locator(`a[href="${path}"]`)).toBeVisible();
  }
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
  const stacked = await section.locator('.not-found__tracks a').evaluateAll(links => links.map(link =>
    link.querySelector('span')!.getBoundingClientRect().top >= link.querySelector('strong')!.getBoundingClientRect().bottom
  ));
  expect(stacked).toEqual([true, true, true]);
  for (const id of ['qa-engineer', 'frontend', 'data-analyst']) {
    const path = '/career-paths/' + id;
    await section.locator(`a[href="${path}"]`).click();
    await expect(page).toHaveURL(new RegExp(path + '$'));
    await expect(section).toHaveCount(0);
    await expect(page.locator('#root h1')).toBeVisible();
    await page.goBack();
  }
});

test('the first evaluation stage presents five lessons before fourteen labs', async ({ page }) => {
  await page.goto('/specializations/llm-evaluation');
  await expect(page.getByLabel('Study plan')).toContainText('5 foundation lessons · 14 labs');
  const foundation = page.locator('.specialty-stages > li').first();
  await expect(foundation.locator('.specialty-task')).toHaveCount(5);
  await expect(foundation.getByText('The AI agent loop', { exact: true })).toBeVisible();
  await expect(foundation.getByText('Test case design techniques', { exact: true })).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
  await foundation.getByRole('link', { name: 'Evaluating LLM applications', exact: true }).click();
  await expect(page).toHaveURL(/\/learn\/ai\/evaluating-llm-applications$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
