import { expect, test } from '@playwright/test';
import { LESSONS } from '../src/lessons/registry';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

const LESSON_IDS = LESSONS.filter((l) => l.status === 'published').map((l) => l.id);

for (const lang of ['en', 'te'] as const) {
  test.describe(`home page (${lang})`, () => {
    test('lists every lesson and the coming-soon categories', async ({ page }) => {
      await page.goto(`/${lang}`);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const cards = page.getByTestId('lesson-list').locator('[data-lesson]');
      await expect(cards).toHaveCount(LESSONS.length);
      for (const id of LESSON_IDS) await expect(page.locator(`[data-lesson="${id}"] a`)).toHaveAttribute('href', `/${lang}/${id}`);
      await expect(page.getByTestId('coming-soon').locator('li')).toHaveCount(3);
      await expectNoHorizontalOverflow(page);
    });

    test('has no accessibility violations', async ({ page }) => {
      await page.goto(`/${lang}`);
      await expect(page.getByTestId('lesson-list')).toBeVisible();
      await expectNoA11yViolations(page);
    });
  });
}

test('Telugu pages show the machine-drafted notice; English pages do not', async ({ page }) => {
  await page.goto('/te');
  await expect(page.getByTestId('draft-notice')).toBeVisible();
  await page.goto('/en');
  await expect(page.getByTestId('draft-notice')).toHaveCount(0);
});

test('language switch keeps the page and is remembered', async ({ page }) => {
  await page.goto('/en/load-balancing');
  await page.getByTestId('lang-te').click();
  await expect(page).toHaveURL(/\/te\/load-balancing$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'te');
  await page.goto('/');
  await expect(page).toHaveURL(/\/te$/);
  await page.getByTestId('lang-en').click();
  await expect(page).toHaveURL(/\/en$/);
  await page.goto('/');
  await expect(page).toHaveURL(/\/en$/);
});

test('site still works when localStorage is blocked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('SecurityError');
      },
    });
  });
  await page.goto('/');
  await expect(page).toHaveURL(/\/en$/);
  await page.getByTestId('lang-te').click();
  await expect(page.getByTestId('lesson-list')).toBeVisible();
});

test('unknown pages show a not-found page', async ({ page }) => {
  await page.goto('/en/no-such-lesson');
  await expect(page.getByTestId('not-found')).toBeVisible();
  await page.goto('/xx/whatever');
  await expect(page.getByTestId('not-found')).toBeVisible();
});

test('skip link moves focus to the main content', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard check runs on desktop');
  await page.goto('/en');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to main content' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});

test('every published lesson is complete and indexable', async ({ page }) => {
  for (const id of LESSON_IDS) {
    await page.goto(`/en/${id}`);
    await expect(page.getByTestId('lesson-placeholder')).toHaveCount(0);
    await expect(page.locator('#experiment')).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).not.toHaveAttribute('content', 'noindex');
  }
});
