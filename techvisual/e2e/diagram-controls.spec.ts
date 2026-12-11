import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

test('diagram speed and zoom controls', async ({ page }) => {
  await page.goto('/learn/system-design/load-balancing');
  const viewport = page.getByTestId('diagram-viewport').first();
  await expect(viewport).toHaveAttribute('data-zoom', '1');
  await page.getByTestId('ctrl-zoom-out').first().isDisabled();
  await page.getByTestId('ctrl-zoom-in').first().click();
  await expect(viewport).toHaveAttribute('data-zoom', '1.5');
  await page.getByTestId('ctrl-zoom-in').first().click();
  await expect(viewport).toHaveAttribute('data-zoom', '2');
  await expect(page.getByTestId('ctrl-zoom-reset').first()).toContainText('200%');
  // Zoomed content scrolls inside the diagram, not the page.
  const scrolls = await viewport.evaluate((el) => el.scrollWidth > el.clientWidth);
  expect(scrolls).toBe(true);
  await expectNoHorizontalOverflow(page);
  await page.getByTestId('ctrl-zoom-reset').first().click();
  await expect(viewport).toHaveAttribute('data-zoom', '1');

  await page.getByTestId('ctrl-speed').first().selectOption('2');
  await page.getByTestId('ctrl-play').first().click();
  await expect(page.getByTestId('step-progress').first()).toContainText('Step 2', { timeout: 10000 });
  await page.getByTestId('ctrl-play').first().click();
  await expectNoA11yViolations(page);
});

test('zoomed diagram pans with the keyboard and mouse, then resets', async ({ page, isMobile }) => {
  await page.goto('/learn/system-design/load-balancing#diagram');
  const viewport = page.getByTestId('diagram-viewport').first();
  const readX = () => viewport.evaluate((el) => el.scrollLeft);
  await page.getByTestId('ctrl-zoom-in').first().click();
  await page.getByTestId('ctrl-zoom-in').first().click();
  await expect(viewport).toHaveAttribute('tabindex', '0');
  await viewport.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(readX).toBeGreaterThan(0);

  if (!isMobile) {
    await viewport.evaluate((el) => { el.scrollLeft = 0; });
    await viewport.scrollIntoViewIfNeeded();
    const box = (await viewport.boundingBox())!;
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 100, y, { steps: 3 });
    await page.mouse.up();
    await expect.poll(readX).toBeGreaterThanOrEqual(100);
  }

  await page.getByTestId('ctrl-zoom-reset').first().click();
  await expect(viewport).toHaveAttribute('data-zoom', '1');
  await expect.poll(readX).toBe(0);
  await expectNoHorizontalOverflow(page);
});
