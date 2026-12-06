import { expect, test } from '@playwright/test';
import { PUBLISHED_LANGUAGES } from '../src/i18n/languages';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

for (const lang of PUBLISHED_LANGUAGES) {
  test.describe(`lesson engine preview (${lang})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(`/${lang}/engine-preview`);
      await expect(page.getByTestId('step-description')).toBeVisible();
    });

    test('step controls move through the timeline', async ({ page }) => {
      const desc = page.getByTestId('step-description');
      const first = await desc.textContent();
      await expect(page.getByTestId('ctrl-prev')).toBeDisabled();
      await page.getByTestId('ctrl-next').click();
      await expect(desc).not.toHaveText(first!);
      await expect(page.getByTestId('step-progress')).toContainText('2');
      await page.getByTestId('ctrl-prev').click();
      await expect(desc).toHaveText(first!);
      await page.getByTestId('ctrl-next').click();
      await page.getByTestId('ctrl-restart').click();
      await expect(desc).toHaveText(first!);
    });

    test('failure scenario runs and recovers', async ({ page }) => {
      const db = page.locator('[data-node="db"]');
      await expect(db).toHaveAttribute('data-state', 'healthy');
      for (let i = 0; i < 3; i++) await page.getByTestId('ctrl-next').click();
      await expect(db).toHaveAttribute('data-state', 'down');
      await page.getByTestId('ctrl-next').click();
      await expect(page.locator('[data-packet="err"]')).toHaveCount(1);
      await page.getByTestId('ctrl-next').click();
      await expect(db).toHaveAttribute('data-state', 'healthy');
    });

    test('play advances automatically and pause stops it', async ({ page }) => {
      const play = page.getByTestId('ctrl-play');
      await play.click();
      await expect(play).toHaveAttribute('data-playing', 'true');
      await expect(page.getByTestId('step-progress')).toContainText('2', { timeout: 5000 });
      await play.click();
      await expect(play).toHaveAttribute('data-playing', 'false');
      const text = await page.getByTestId('step-progress').textContent();
      await page.waitForTimeout(2600);
      await expect(page.getByTestId('step-progress')).toHaveText(text!);
    });

    test('is usable without horizontal page scroll and has no a11y violations', async ({ page }) => {
      await expectNoHorizontalOverflow(page);
      await expectNoA11yViolations(page);
    });
  });
}

test('respects prefers-reduced-motion', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/en/engine-preview');
  await page.getByTestId('ctrl-next').click();
  await expect(page.locator('.packet.is-static')).toHaveCount(1);
  await context.close();
});

test('controls are keyboard operable', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard check runs on desktop');
  await page.goto('/en/engine-preview');
  await page.getByTestId('ctrl-next').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('step-progress')).toContainText('2');
  await page.keyboard.press('Space');
  await expect(page.getByTestId('step-progress')).toContainText('3');
});

test('diagram view supports zoom, pan and faster playback', async ({ page }) => {
  await page.goto('/en/engine-preview');
  const diagram = page.locator('svg.diagram');
  const fullView = await diagram.getAttribute('viewBox');
  await page.getByText('Diagram view and playback settings').click();
  await page.getByRole('combobox', { name: 'Diagram zoom' }).selectOption('2');
  await expect(diagram).not.toHaveAttribute('viewBox', fullView!);
  const centered = await diagram.getAttribute('viewBox');
  await page.getByRole('button', { name: 'Pan right' }).click();
  await expect(diagram).not.toHaveAttribute('viewBox', centered!);
  await page.getByRole('combobox', { name: 'Animation speed' }).selectOption('2');
  await expect(page.locator('.animated-diagram')).toHaveAttribute('data-speed', '2');
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
});
