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
  // WebKit lists both the preload and the zero-byte cache hit by the img.
  // Require one responsive URL and exactly one network transfer.
  const artwork = await page.evaluate(() => performance.getEntriesByType('resource')
    .filter(r => r.name.includes('/web-stack-'))
    .map(r => ({ url: r.name, bytes: (r as PerformanceResourceTiming).transferSize })));
  expect(new Set(artwork.map(r => r.url)).size).toBe(1);
  expect(artwork.filter(r => r.bytes > 0)).toHaveLength(1);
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

test('an interrupted home catalogue download still offers Try again on the active page', async ({ page }) => {
  const chunk = '**/assets/HomeCatalogue-*.js';
  await page.route(chunk, route => route.abort('failed'));
  await page.goto('/');
  await expect(page.getByTestId('load-error')).toBeVisible();

  await page.unroute(chunk);
  await page.getByTestId('load-retry').click();
  await expect(page.locator('#begin-heading')).toBeVisible();
  await expect(page.getByTestId('load-error')).toHaveCount(0);
});
