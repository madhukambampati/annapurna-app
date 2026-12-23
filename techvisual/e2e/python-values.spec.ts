import { expect, test } from '@playwright/test';
import { pythonBasics } from '../src/platform/tutor/pythonBasics';
import { expectNoHorizontalOverflow } from './helpers';

test('Python treats True, False and None as values and stops runaway loops', async ({ page }) => {
  await page.goto('/programming/python?unit=editor');
  const box = page.getByRole('textbox', { name: 'Your code', exact: true });
  const feedback = page.locator('pre.coding-feedback');
  for (const [code, output] of [
    ['if True:\n    print("a")', 'a'],
    ['while True:\n    print(None)\n    break', 'None'],
    ['def echo(flag):\n    return flag\nif False:\n    print(0)\nelif not None and echo(True):\n    print(False)', 'False'],
    ['true = 5\nprint(true)', '5'],
    ['print(int("5") + 2)', '7'],
    ['name = "Ravi"\nprint(f"Hi {name}")', 'Hi Ravi'],
    ['total = 5\nprint("Total", total)', 'Total 5'],
    ['price = 45\nprint(f"Bill {price * 3:>5}")', 'Bill   135'],
  ] as const) {
    await box.fill(code);
    await page.getByRole('button', { name: 'Run code', exact: true }).click();
    await expect(feedback).toHaveText('Output ' + output);
  }
  await box.fill('while True:\n    pass');
  await page.getByRole('button', { name: 'Run code', exact: true }).click();
  await expect(feedback).toContainText('Step limit reached (160 steps)');
  await expect(feedback).toContainText('break');
  await expectNoHorizontalOverflow(page);
});

test('Python explains the mistake and leaves learner code unchanged', async ({ page }) => {
  await page.goto('/programming/python?unit=editor');
  const box = page.getByRole('textbox', { name: 'Your code', exact: true });
  for (const [code, hint] of [
    ['True = 5', 'True is a Python value'],
    ['x = true\nprint(x)', 'True with a capital T'],
    ['x = false\nprint(x)', 'False with a capital F'],
    ['x = none\nprint(x)', 'None with a capital N'],
    ['totl = 5\nprint(total)', 'Did you mean totl?'],
    ['Total = 5\nprint(total)', 'capital T'],
    ['print(Namaste)', 'print("Namaste")'],
    ['print("5" + 2)', 'TypeError'],
  ] as const) {
    await box.fill(code);
    await page.getByRole('button', { name: 'Run code', exact: true }).click();
    await expect(page.locator('pre.coding-feedback')).toContainText(hint);
    await expect(box).toHaveValue(code);
    await expectNoHorizontalOverflow(page);
  }
});

test('Help handles contractions and opens the Python exercise for each question', async ({ page }) => {
  await page.goto('/help');
  const latest = page.getByRole('log').locator('section').last();
  const ask = async (question: string, answer: string, unit: string) => {
    await page.getByLabel('Your question').fill(question);
    await page.getByRole('button', { name: 'Ask', exact: true }).click();
    await expect(latest.locator('h3')).toHaveText(question);
    await expect(latest.locator('.tutor__answer')).toContainText(answer);
    await expect(latest.locator('a[href^="/programming/python?unit="]')).toHaveAttribute('href', '/programming/python?unit=' + unit);
  };
  await ask('whats a dictonary', 'A dictionary pairs', 'start-5');
  await ask("what's a dictionary?", 'A dictionary pairs', 'start-5');
  await ask('what is a fuction', 'A function is', 'start-4');
  for (const lang of ['en', 'te', 'hi', 'te-Latn'] as const) {
    await page.getByLabel('Answer language').selectOption(lang);
    await ask('what is a typeerror', pythonBasics.find(n => n.id === 'type-error')!.answers[lang], 'type-conversion');
    await expectNoHorizontalOverflow(page);
  }
  await latest.locator('a[href^="/programming/python?unit="]').click();
  await expect(page).toHaveURL(/\/programming\/python\?unit=type-conversion$/);
  await expect(page.locator('.course-outline [aria-current="step"]').first()).toHaveAttribute('href', '/programming/python?unit=type-conversion');
});
