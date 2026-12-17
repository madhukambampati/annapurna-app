import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow } from './helpers';

test('Tab completes a Git suggestion once, then leaves the field. Local shortcuts keep the draft private.', async ({ page }) => {
  await page.goto('/labs/git');
  const input = page.getByTestId('terminal-input');
  const output = page.getByTestId('terminal-output');
  await input.fill('git st');
  await input.press('End');
  await input.press('Tab');
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('git status');
  await page.keyboard.press('Tab');
  await expect(page.getByTestId('terminal-run')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(input).toBeFocused();
  await input.press('Enter');
  await expect(output).toContainText('working tree clean');
  await input.fill('git accidental');
  await input.evaluate((el: HTMLInputElement) => el.setSelectionRange(4, 4));
  await input.press('Control+k');
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('git ');
  await input.press('Control+c');
  await expect(input).toHaveValue('');
  await input.press('Control+l');
  await expect(output).toBeEmpty();
  await input.press('ArrowUp');
  await expect(input).toHaveValue('git status');
  await input.press('Enter');
  await expect(output).toContainText('working tree clean');
});

test('a rejected paste or empty submission never executes a stale command', async ({ page }) => {
  await page.goto('/labs/docker');
  const input = page.getByTestId('terminal-input');
  const output = page.getByTestId('terminal-output');
  const feedback = page.getByTestId('terminal-feedback');
  await input.press('Enter');
  await expect(feedback).toContainText('Type a command');
  const initial = await output.textContent();
  await input.fill('docker images');
  for (const value of ['docker images\ndocker ps', 'a'.repeat(301)]) {
    await input.evaluate((el, text) => {
      const clipboardData = new DataTransfer();
      clipboardData.setData('text/plain', text);
      el.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }));
    }, value);
    await expect(feedback).toContainText('Paste cancelled');
    await input.press('Enter');
    await expect(output).toHaveText(initial!);
    await expect(input).toHaveValue('docker images');
  }
  await input.fill('docker ps -a');
  await input.press('Enter');
  await expect(output).toContainText('shop-api');
  expect(await output.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  const chips = page.locator('.terminal__suggest .chip-btn');
  await expect(chips.first()).toBeVisible();
  expect(await chips.evaluateAll(buttons => buttons.every(button => button.getBoundingClientRect().height >= 44))).toBe(true);
  await expectNoHorizontalOverflow(page);
});
