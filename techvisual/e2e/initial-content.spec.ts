import { expect, test } from '@playwright/test';
import { lessonUrl } from './urls';

test('the Variables definition can be read while the application script is still in flight', async ({ page }) => {
  let resume!: () => void;
  const pending = new Promise<void>(resolve => { resume = resolve; });
  await page.route('**/assets/index-*.js', async route => {
    await pending;
    await route.continue();
  });

  try {
    await page.goto(lessonUrl('variables-types-memory'), { waitUntil: 'commit' });
    const article = page.locator('#first-read');
    await expect(article.getByText('What is a variable?')).toBeVisible();
    await expect(article.getByText(/^A variable is a name for a value/)).toBeVisible();
    await expect(page.locator('link[rel="stylesheet"][href^="/assets/"]').first()).toBeAttached();
    await expect(page.locator('style')).toHaveCount(0);
  } finally {
    resume();
  }
  await expect(page.locator('#main .lesson-intro__meaning')).toBeVisible();
  await expect(page.locator('#first-read')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
});

test('shared metadata, footer and lazy artwork on the home page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.site-footer__tagline')).toContainText('Grow Your Career');
  for (const selector of ['[name="twitter:title"]', '[property="og:title"]']) {
    await expect(page.locator('meta' + selector)).toHaveAttribute('content', await page.title());
  }
  const diagram = page.locator('.network-stage img');
  await expect(diagram).toHaveAttribute('loading', 'lazy');
  const preload = page.locator('link[rel="preload"][as="image"]');
  await expect(preload).toHaveAttribute('imagesrcset', (await diagram.getAttribute('srcset'))!);
  await expect(preload).toHaveAttribute('imagesizes', (await diagram.getAttribute('sizes'))!);
  await expect.poll(() => diagram.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  expect(await page.evaluate(() => performance.getEntriesByType('resource').filter(r => r.name.includes('/web-stack-')).length)).toBe(1);
  await expect(page.locator('.path-art img').first()).toHaveAttribute('loading', 'lazy');
});

test('My Learning opens immediately while its module is in flight, without placeholder progress', async ({ page }) => {
  await page.goto('/about');
  await expect(page.locator('#main h1')).toHaveText('About TechVisual');
  let resume!: () => void;
  const pending = new Promise<void>(resolve => { resume = resolve; });
  await page.route(/\/(?:assets\/MyLearningPage-[^/]+\.js|src\/pages\/my-learning\/MyLearningPage\.tsx)(?:\?.*)?$/, async route => {
    await pending;
    await route.continue();
  });
  try {
    await page.locator('a[href="/my-learning"]:visible').first().click();
    await expect(page.locator('#main h1')).toHaveText('My Learning');
    await expect(page.locator('#main').getByRole('status')).toContainText('Loading your saved activities');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    await expect(page.getByTestId('stat-xp')).toHaveCount(0);
    await expect(page.getByTestId('empty-state')).toHaveCount(0);
  } finally {
    resume();
  }
  await expect(page.getByTestId('my-learning')).toBeVisible();
  await expect(page.getByText(/Loading your saved activities/)).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
});
