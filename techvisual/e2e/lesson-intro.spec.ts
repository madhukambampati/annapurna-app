import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow, lessonUrl } from './helpers';

test('a new learner sees a definition before touching the apple counter or the Python editor', async ({ page }) => {
  await page.goto(lessonUrl('variables-types-memory'));
  const intro = page.locator('#lesson-intro');
  await expect(intro.getByRole('heading', { name: 'What is a variable?' })).toBeInViewport();
  await expect(intro).toContainText(/A variable is .*Why it matters.*Everyday example.*two apples/i);
  const value = intro.locator('dd').last();
  await expect(value).toHaveText('2');
  await intro.getByRole('button', { name: 'Add one apple' }).click();
  await expect(value).toHaveText('3');
  await expect(intro.locator('dd').first()).toHaveText('apples');
  await intro.getByRole('button', { name: 'Remove one apple' }).click();
  await expect(value).toHaveText('2');
  const summary = intro.locator('summary');
  const answer = intro.locator('details p');
  await expect(answer).toBeHidden();
  await summary.press('Enter');
  await expect(answer).toContainText('14');
  await expect(page.getByRole('button', { name: 'Continue to Predict' })).toBeDisabled();
  const workshop = page.getByTestId('visual-workshop');
  await expect(workshop).toContainText('Python is a language for writing instructions');
  await expect(workshop).toContainText('print shows a value on the screen');
  await expect(workshop.getByText('A name you use to find a value.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Go deeper at your own pace' })).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
  await summary.press('Space');
  await expect(answer).toBeHidden();
});

for (const [id, hash] of [['ip-subnets', '#guided-practice'], ['variables-types-memory', '#visual-practice']] as const) {
  test('a direct workshop link starts with the explanation for ' + id, async ({ page }) => {
    await page.goto(lessonUrl(id) + hash);
    await expect(page.locator('.workshop__instruction')).toBeVisible();
    await expect(page.locator('.lesson-intro__meaning')).toBeInViewport();
    await expectNoHorizontalOverflow(page);
  });
}

test('starting a workshop after reading its introduction goes straight to See', async ({ page }) => {
  await page.goto(lessonUrl('authn-vs-authz'));
  await expect(page.locator('#intro-question')).toBeVisible();
  await page.getByRole('link', { name: 'Start guided workshop' }).click();
  await expect(page.locator('.workshop__instruction h3')).toBeFocused();
  await expect(page.locator('#lesson-intro')).toHaveCount(1);
});
