import { expect, test, type Locator } from '@playwright/test';
import { expectNoHorizontalOverflow, lessonUrl } from './helpers';

async function expectActiveStepInView(row: Locator) {
  await expect.poll(() => row.evaluate(list => {
    const header = document.querySelector('.site-header')!.getBoundingClientRect();
    const strip = list.getBoundingClientRect();
    const active = list.querySelector('[aria-current="step"]')!.getBoundingClientRect();
    return strip.top >= header.bottom && strip.bottom <= window.innerHeight &&
      active.left >= strip.left - 1 && active.right <= strip.right + 1;
  })).toBe(true);
}

test('opening the guided workshop and advancing keeps the steps clear of the sticky header', async ({ page }) => {
  await page.goto(lessonUrl('ip-subnets'));
  await page.getByRole('link', { name: 'Start guided workshop' }).click();
  const guide = page.locator('#guided-practice');
  const row = guide.getByRole('list', { name: 'Learning steps' });
  const heading = guide.locator('.workshop__instruction h3');
  await expect(heading).toBeFocused();
  await expectActiveStepInView(row);
  const next = guide.getByTestId('ctrl-next');
  const predict = guide.getByRole('button', { name: 'Continue to Predict' });
  await expect(predict).toBeDisabled();
  while (await next.isEnabled()) await next.click();
  // The last frame renders before its completion effect unlocks Continue.
  // Keyboard presses do not wait for a disabled control to become actionable.
  await expect(predict).toBeEnabled();
  await predict.focus();
  await expect(predict).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(heading).toHaveText(/Predict/);
  await expect(heading).toBeFocused();
  await expectActiveStepInView(row);
  await expectNoHorizontalOverflow(page);
});

test('a narrow stepper is scrollable by keyboard with cues for the remaining steps', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(lessonUrl('variables-types-memory') + '#visual-practice');
  const guide = page.getByTestId('visual-workshop');
  const row = guide.getByRole('list', { name: 'Learning steps' });
  const left = guide.locator('[data-edge="left"]');
  const right = guide.locator('[data-edge="right"]');
  await expect(row).toHaveAttribute('tabindex', '0');
  const canvas = page.getByTestId('diagram-viewport').first();
  await expect(canvas).toHaveAttribute('tabindex', '0');
  await expect(canvas.locator('.node.is-active .node__icon').first()).toHaveCSS('filter', 'none');
  await expect(page.locator('.lesson-intro__meaning')).toBeInViewport();
  await expect(left).toHaveCount(0);
  await expect(right).toBeVisible();
  await row.press('ArrowRight');
  await expect(left).toBeVisible();
  await row.evaluate(list => { list.scrollLeft = list.scrollWidth; });
  await expect(right).toHaveCount(0);
  await expect(left).toBeVisible();
  await guide.getByRole('button', { name: 'Run next line' }).click();
  await guide.getByRole('button', { name: 'Continue to Predict' }).click();
  await expectActiveStepInView(row);
  await expectNoHorizontalOverflow(page);
});

test('rapid activations leave the diagram paused, then keyboard playback resumes normally', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(lessonUrl('load-balancing') + '#diagram');
  const play = page.getByTestId('ctrl-play');
  const canvas = page.getByTestId('diagram-viewport');
  await play.press('Enter');
  await expect(play).toHaveAccessibleName('Pause');
  await play.evaluate((button: HTMLButtonElement) => {
    for (let i = 0; i < 6; i++) button.click();
  });
  await expect(play).toHaveAttribute('data-playing', 'false');
  await expect(canvas).toHaveAttribute('data-frozen', 'true');
  await expect(page.getByTestId('step-progress')).toContainText('Step 1 of');
  await page.getByTestId('ctrl-next').press('Enter');
  await expect(page.getByTestId('step-progress')).toContainText('Step 2 of');
  await play.press('Space');
  await expect(play).toHaveAttribute('data-playing', 'true');
  await expect(canvas).toHaveAttribute('data-frozen', 'false');
  await play.press('Enter');
  await expect(play).toHaveAccessibleName('Play');
});
