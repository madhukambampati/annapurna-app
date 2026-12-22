import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow } from './helpers';
import { LANGUAGE_COURSES, MODULE_COUNT } from '../src/programming/catalogue';
import { tracks } from '../src/programming/courses/all';
import { listing } from '../src/programming/courses/engine';

for (const { id, name } of LANGUAGE_COURSES) {
  test(name + ' separates required work from projects and explains both mistaken first predictions', async ({ page }) => {
    const track = tracks[id];
    const required = track.topics.length + MODULE_COUNT + 3; // writing practice, portfolio and assessment
    const optional = track.projects!.length;
    await page.goto('/programming/' + id);
    const overview = page.locator('.course-overview');
    await expect(overview).toContainText('0 of ' + required + ' required activities complete');
    await expect(overview).toContainText('0 of ' + optional + ' optional projects complete');
    const toggle = page.locator('.outline-toggle');
    const counts = required + ' required activities + ' + optional + ' optional projects';
    await expect(toggle).toContainText(counts);
    if (await toggle.isVisible()) {
      await toggle.click();
      await expect(toggle).toHaveText('Close course outline · ' + counts);
      await expectNoHorizontalOverflow(page);
      await toggle.click();
    }
    const outline = page.locator('#units');
    await expect(outline.locator('a[href*="unit=project-"]')).toHaveCount(optional);
    await expect(outline.locator('a:not([href*="unit=project-"])')).toHaveCount(required);

    const opening = track.topics[0]!;
    const activity = page.getByTestId('topic-practice');
    const feedback = activity.locator('.coding-feedback');
    await activity.getByTestId('prediction-1').click();
    await expect(feedback).toContainText(opening.repair[2]);
    await expect(feedback).toContainText(opening.hint);
    await expect(feedback).not.toContainText('broken version');
    const line = opening.code.split('\n').findIndex(row => row.includes('@edit'));
    await expect(feedback).toContainText(listing(opening, 0, false)[line]!.trim());
    await activity.getByTestId('prediction-2').click();
    await expect(feedback).toContainText('input ' + opening.samples[1]![1]);
    await expect(feedback).toContainText('This run uses ' + opening.samples[0]![1]);
    await expect(page.getByRole('button', { name: 'Trace & compare' })).toBeDisabled();
    await expectNoHorizontalOverflow(page);
    await activity.getByTestId('prediction-0').click();
    await expect(feedback).toContainText('Correct.');
    await expect(page.getByRole('button', { name: 'Trace & compare' })).toBeEnabled();
    await expect(overview).toContainText('0 of ' + required + ' required activities complete');
  });
}

test('Python first line explains a name error and a missing parenthesis, then runs the corrected greeting', async ({ page }) => {
  await page.goto('/programming/python');
  await page.getByRole('link', { name: 'Write your first line →' }).click();
  const code = page.getByRole('textbox', { name: 'Your code', exact: true });
  const run = page.getByRole('button', { name: 'Run code', exact: true });
  const feedback = page.locator('pre.coding-feedback');
  await code.fill('print(Namaste)');
  await run.click();
  await expect(feedback).toContainText('Line 1: NameError');
  await expect(feedback).toContainText('Without quotes, Namaste is a variable name');
  await expect(feedback).toContainText('print("Namaste")');
  await code.fill('print("Hi"');
  await run.click();
  await expect(feedback).toContainText('Missing closing parenthesis');
  await expect(feedback).toContainText('print("Hi")');
  await expectNoHorizontalOverflow(page);
  await code.fill('print("Namaste")');
  await run.click();
  await expect(feedback).toHaveText('Output Namaste');
  await expect(page.locator('pre.try-again')).toHaveCount(0);
  await expect(page.getByText('Practice interpreter · 0 of 4 tasks passed')).toBeVisible();
});

test('Python guides first-time users from a capitalized instruction to a working program', async ({ page }) => {
  await page.goto('/programming/python?unit=editor&from=first-greeting');
  const code = page.getByRole('textbox', { name: 'Your code', exact: true });
  const run = page.getByRole('button', { name: 'Run code', exact: true });
  const feedback = page.locator('pre.coding-feedback');
  for (const [line, spelling] of [
    ['Print("Hi")', 'print'], ['PRINT("Hi")', 'print'], ['name = Input("Name")', 'input'],
    ['If n > 0:', 'if'], ['For n in range(3):', 'for'], ['While n > 0:', 'while'], ['Def twice(n):', 'def'],
  ] as const) {
    await code.fill(line);
    await run.click();
    await expect(feedback).toContainText('Line 1: Python is case-sensitive');
    await expect(feedback).toContainText('lowercase ' + spelling);
    await expect(feedback).not.toContainText('Expected “=”');
    if (spelling === 'input') await expect(feedback).toContainText('no input prompt');
  }
  await expectNoHorizontalOverflow(page);
  await code.fill('print("Hi")');
  await run.click();
  await expect(feedback).toHaveText('Output Hi');
  await expect(page.getByText('Practice interpreter · 0 of 4 tasks passed')).toBeVisible();
});

test('Python uses the name already in memory and suggests a spelling repair for prnt', async ({ page }) => {
  await page.goto('/programming/python?unit=editor&from=first-greeting');
  const code = page.getByRole('textbox', { name: 'Your code', exact: true });
  const run = page.getByRole('button', { name: 'Run code', exact: true });
  const feedback = page.locator('pre.coding-feedback');
  for (const [line, hint, fixed, output] of [
    ['Total = 5\nprint(total)', 'capital T', 'Total = 5\nprint(Total)', '5'],
    ['prnt("Hi")', 'Did you mean print?', 'print("Hi")', 'Hi'],
  ] as const) {
    await code.fill(line);
    await run.click();
    await expect(feedback).toContainText(hint);
    await expect(feedback).toContainText(fixed.split('\n').at(-1)!);
    await expect(feedback).not.toContainText(/quotes|Expected “=”/);
    await expectNoHorizontalOverflow(page);
    await code.fill(fixed);
    await run.click();
    await expect(feedback).toHaveText('Output ' + output);
  }
  await code.fill('cart = ["tea", "milk", "tea"]\ncart.remove("tea")\nprint(cart)');
  await run.click();
  await expect(feedback).toHaveText("Output ['milk', 'tea']");
  await expectNoHorizontalOverflow(page);
});
