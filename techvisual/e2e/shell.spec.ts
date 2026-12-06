import { expect, test } from '@playwright/test';
import { PUBLISHED_LANGUAGES } from '../src/i18n/languages';
import { LESSONS } from '../src/lessons/registry';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

const LESSON_IDS = LESSONS.filter((l) => l.status === 'published').map((l) => l.id);

for (const lang of PUBLISHED_LANGUAGES) {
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

test('Telugu is unpublished: old links go to the English page, no switcher or draft notice', async ({ page }) => {
  await page.goto('/te/load-balancing');
  await expect(page).toHaveURL(/\/en\/load-balancing$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByTestId('draft-notice')).toHaveCount(0);
  await expect(page.getByTestId('lang-te')).toHaveCount(0);
  await page.goto('/te');
  await expect(page).toHaveURL(/\/en$/);
});

test('a stored or browser Telugu preference still lands on English', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('techvisual.lang', 'te'));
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
  const skip = page.getByRole('link', { name: 'Skip to main content' });
  await expect(skip).toBeAttached();
  await page.keyboard.press('Tab');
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
