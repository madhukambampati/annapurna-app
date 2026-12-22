import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';
import python from '../src/programming/python';
import javascript from '../src/programming/javascript';
import typescript from '../src/programming/typescript';
import java from '../src/programming/java';
import rust from '../src/programming/rust';
import { LANGUAGE_COURSES } from '../src/programming/catalogue';

test('programming is discoverable on Home and offers a JavaScript prerequisite', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Learn programming', exact: true }).click();
  await expect(page).toHaveURL('/programming');
  await expect(page.locator('.coding-cards h3 a')).toHaveCount(5);
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
  await page.getByRole('link', { name: 'TypeScript', exact: true }).click();
  await page.getByRole('link', { name: 'JavaScript foundations' }).click();
  await expect(page.locator('#program-heading')).toHaveText('Step 1 · What is programming? Tell a checkout screen what to show');
  const toggle = page.getByRole('button', { name: /Browse course outline/ });
  if (await toggle.isVisible()) await toggle.click();
  await page.locator('#units a[href$="unit=start-1"]').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('JavaScript foundations');
  await page.goto('/programming/unknown-example');
  await expect(page.locator('.coding')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

for (const course of [python, javascript, typescript, java, rust]) {
  test(course.id + ' predictions, line tracing, practice, repair, resume and completed course', async ({ page }) => {
    test.setTimeout(125_000);
    const name = LANGUAGE_COURSES.find(row => row.id === course.id)!.name;
    const path = '/programming/' + course.id;
    const button = (name: string) => page.getByRole('button', { name, exact: true });
    const activity = page.getByTestId('code-activity');
    const choose = async (group: string, answer: number) =>
      activity.getByRole('group', { name: group }).getByRole('button').nth(answer).click();
    await page.goto(path);
    if (course.id === 'typescript') {
      await expect(page.locator('#program-heading')).toHaveText('Step 1 · What is programming? Show visitors where to check in');
      await page.goto(path + '?unit=start-1');
    }
    if (course.id === 'rust') {
      await expect(page.locator('#program-heading')).toHaveText('Step 1 · What is programming? Show a driver the loading bay');
      await page.goto(path + '?unit=start-1');
    }
    if (course.id === 'javascript') {
      await expect(page.locator('#program-heading')).toHaveText('Step 1 · What is programming? Tell a checkout screen what to show');
      await page.goto(path + '?unit=start-1');
    }
    if (course.id === 'java') {
      await expect(page.locator('#program-heading')).toHaveText('Step 1 · What is programming? Tell a ticket desk what to display');
      await page.goto(path + '?unit=start-1');
    }
    if (course.id === 'python') {
      await expect(page.locator('#program-heading')).toHaveText('Step 1 · What is programming? Run a welcome message at the counter');
      await page.goto(path + '?unit=start-1');
    }
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name + ' foundations');
    for (const [index, step] of course.steps.entries()) {
      await expect(page.locator('#program-heading')).toContainText(step.title);
      await expect(activity).toHaveAttribute('data-stage', '0');
      await expect(activity.getByTestId('code-output')).toHaveCount(0);
      const predictions = activity.getByRole('group', { name: 'Choose your prediction' }).getByRole('button');
      for (const [i, feedback] of step.prediction.feedback.entries()) {
        if (i === step.prediction.correct) continue;
        await choose('Choose your prediction', i);
        await expect(activity).toContainText('Try again');
        await expect(activity).toContainText(feedback);
        await expect(button('Continue to Trace →')).toHaveCount(0);
      }
      await choose('Choose your prediction', step.prediction.correct);
      await expect(predictions.nth((step.prediction.correct + 1) % 3)).toBeDisabled();
      await button('Continue to Trace →').click();
      await button('Next line').click();
      await expect(activity.locator('[aria-current="step"]')).toHaveCount(1);
      await button('Run to end').click();
      await expect(page.getByTestId('code-output')).toHaveText(step.run(step.input.initial, false).frames.at(-1)!.output!);
      await button('Continue to Practise →').click();
      if (!index) {
        await expect(activity).toHaveAttribute('data-stage', '2');
        if (course.id === 'python') {
          await page.goto('/');
          await page.getByRole('link', { name: 'Resume Python', exact: true }).click();
        }
        await page.reload();
        await expect(activity).toHaveAttribute('data-stage', '2');
        await button('Run to end').click();
        await expect(activity).toContainText('Try setting the input');
        await expectNoA11yViolations(page);
      }
      await expect(activity).toContainText(step.practice.task);
      const slider = activity.getByRole('slider', { name: step.input.label, exact: true });
      await expect(slider).toHaveAttribute('aria-valuetext', step.input.valueText(step.input.initial));
      await expect(activity.locator('.range-endpoints > span')).toHaveText([String(step.input.min), String(step.input.max)]);
      await slider.evaluate((input, value) => {
        const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
        set.call(input, value);
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }, step.practice.value);
      await expect(slider).toHaveAttribute('aria-valuetext', step.input.valueText(step.practice.value));
      await button('Run to end').click();
      await button('Continue to Fix →').click();
      await button('Run to end').click();
      const feedback = activity.getByRole('status');
      const repairs = activity.getByRole('group', { name: 'Choose a replacement line' });
      for (const [i, fix] of step.bug.fixes.entries()) {
        if (i === step.bug.correct) continue;
        await repairs.getByRole('button', { name: fix.line, exact: true }).click();
        await expect(feedback).toHaveText('Try a different line. ' + fix.feedback);
        await expectNoHorizontalOverflow(page);
      }
      if (!index) {
        await activity.getByText('Show a hint').click();
        await expect(activity.getByText(step.bug.hint, { exact: true })).toBeVisible();
      }
      await choose('Choose a replacement line', step.bug.correct);
      await expect(activity).toContainText('Repair applied');
      await expect(button('Next line')).toBeFocused();
      await button('Run to end').click();
      await expect(feedback).toHaveText('Module complete. ' + step.bug.fixes[step.bug.correct].feedback);
      if (index < course.steps.length - 1) await button('Next module →').click();
    }
    await activity.getByRole('link', { name: 'View saved progress' }).click();
    const progress = page.getByRole('region', { name: 'Programming foundations' });
    await expect(progress).toContainText(name + ' · 5 of 5 modules · Foundations complete');
    await page.reload();
    await expect(progress).toContainText('Foundations complete');
    await expect(page.getByTestId('empty-state')).toHaveCount(0);
  });
}
