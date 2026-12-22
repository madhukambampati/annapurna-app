import { expect, test } from '@playwright/test';
import { pythonBasics } from '../src/platform/tutor/pythonBasics';
import { expectNoHorizontalOverflow } from './helpers';

const questions = [
  ['elif', 'what is elif', 'elif ante enti', 'elif'],
  ['list', 'what is a list', 'list ante enti', 'list-copy'],
  ['dictionary', 'what is a dictionary', 'dictionary ante enti', 'start-5'],
  ['string', 'what is a string', 'string ante enti', 'string-slices'],
  ['errors', 'How do I read an error message?', 'error vasthe em cheyali', 'error-messages'],
  ['condition', 'What is if/else?', 'if/else ante enti', 'start-2'],
  ['print', 'What is print?', 'print ante enti', 'first-greeting'],
  ['input', 'What is input?', 'input ante enti', 'first-input'],
  ['comments', 'What are comments?', 'comments ante enti', 'first-comments'],
  ['tuple', 'What is a tuple?', 'tuple ante enti', 'tuple-unpacking'],
  ['set', 'What is a set?', 'set ante enti', 'sets'],
  ['conversion', 'What is type conversion?', 'type conversion ante enti', 'type-conversion'],
  ['indentation', 'What is indentation?', 'indentation ante enti', 'start-2'],
  ['break', 'What is break?', 'break ante enti', 'loop-control'],
  ['continue', 'What is continue?', 'continue ante enti', 'loop-control'],
  ['loop-control', 'What is break/continue?', 'break/continue ante enti', 'loop-control'],
  ['loop', 'What is a loop?', 'loop ante enti', 'start-3'],
  ['function', 'What is a function?', 'function ante enti', 'start-4'],
  ['variable', 'What is a variable?', 'variable ante enti', 'start-1'],
] as const;

for (const lang of ['en', 'te-Latn'] as const) {
  test('Python Help gives a direct answer and matching exercise in ' + lang, async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto('/help');
    await page.getByLabel('Answer language').selectOption(lang);
    const latest = page.getByRole('log').locator('section').last();
    for (const [id, english, tenglish, unit] of questions) {
      const question = lang === 'en' ? english : tenglish;
      await page.getByLabel('Your question').fill(question);
      await page.getByRole('button', { name: 'Ask', exact: true }).click();
      await expect(latest.locator('h3')).toHaveText(question);
      const answer = latest.locator('.tutor__answer');
      const note = pythonBasics.find(n => n.id === id);
      if (note) await expect(answer).toHaveText(note.answers[lang]);
      else await expect(answer).toContainText(new RegExp(id, 'i'));
      await expect(latest.getByTestId('closest-matches')).toHaveCount(0);
      await expect(latest.locator('a').first()).toHaveAttribute('href', '/programming/python?unit=' + unit);
      if (id === 'list') {
        await expect(latest).not.toContainText(/graphs?|adjacency/i);
        await expect(latest.locator('a[href*="graph"]')).toHaveCount(0);
      }
    }
    await expectNoHorizontalOverflow(page);
    await page.getByLabel('Your question').fill('What is a Python moonbeam compiler?');
    await page.getByRole('button', { name: 'Ask', exact: true }).click();
    await expect(latest.getByTestId('closest-matches')).toBeVisible();
    await expect(latest).not.toContainText('From TechVisual study notes');
    await expect(latest.locator('a[href*="unit="]')).toHaveCount(0);
  });
}
