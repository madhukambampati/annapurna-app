import { test, expect } from '@playwright/test';
import { courseNotes, type AdditionalCourse } from '../src/platform/tutor/courseNotes';
import { expectNoHorizontalOverflow } from './helpers';

const questions = [
  ['en', 'How do I add an item to a list?', 'list-add'],
  ['te', 'లిస్ట్ నుంచి ఒక ఐటమ్ ఎలా తీసేయాలి?', 'list-remove'],
  ['hi', 'लिस्ट और डिक्शनरी में क्या फर्क है?', 'list-dictionary'],
  ['te-Latn', 'Naa code pani cheyatledu', 'errors'],
] as const;

for (const course of Object.keys(courseNotes) as AdditionalCourse[]) {
  test(course + ' Help follows the course, respects an explicit override and opens the practice step', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.goto('/programming/' + course);
    await page.getByRole('link', { name: /^Ask about / }).click();
    await expect(page).toHaveURL('/help');
    const select = page.getByLabel('Programming course (optional)');
    await expect(select).toHaveValue(course, { timeout: 15_000 });
    const latest = page.getByRole('log').locator('section').last();
    const ask = async (q: string) => {
      await page.getByLabel('Your question').fill(q);
      await page.getByRole('button', { name: 'Ask', exact: true }).click();
      await expect(latest.locator('h3')).toHaveText(q);
      await expect(latest.locator('a')).toHaveCount(1);
    };
    for (const [lang, q, id] of questions) {
      await page.getByLabel('Answer language').selectOption(lang);
      await ask(q);
      const note = courseNotes[course].find(n => n.id === id)!;
      await expect(latest.locator('.tutor__answer')).toHaveText(note.answers[lang]);
      await expect(latest.locator('a')).toHaveAttribute('href', '/programming/' + course + '?unit=' + note.unit);
      await expectNoHorizontalOverflow(page);
    }
    await ask('What is a list in Python?');
    await expect(latest.locator('a')).toHaveAttribute('href', '/programming/python?unit=list-copy');
    await expect(select).toHaveValue(course);
    await ask('moonbeam compiler');
    await expect(latest.getByTestId('closest-matches').locator('a')).toHaveAttribute('href', '/programming/' + course);
    await ask('Variable ante enti?');
    await latest.locator('a').click();
    await expect(page).toHaveURL('/programming/' + course + '?unit=start-1');
    await expect(page.locator('.course-outline [aria-current="step"]').first()).toHaveAttribute('href', '/programming/' + course + '?unit=start-1');
    expect(errors).toEqual([]);
  });
}

for (const [course, setup, display, bad, good] of [
  ['java', 'int Total = 5;', 'System.out.println(total);', 'system.out.println("Hi");', 'System.out.println("Hi");'],
  ['javascript', 'let Total = 5;', 'console.log(total);', 'Console.log("Hi");', 'console.log("Hi");'],
  ['typescript', 'let Total: number = 5;', 'console.log(total);', 'console.lgo("Hi");', 'console.log("Hi");'],
  ['rust', 'let Total = 5;', 'println!("{total}");', 'println("Hi");', 'println!("Hi");'],
] as const) {
  test(course + ' editor explains the exact name and output call before a successful rerun', async ({ page }) => {
    await page.goto('/programming/' + course + '?unit=editor');
    const feedback = page.locator('pre.coding-feedback');
    const run = async (code: string) => {
      await page.getByRole('textbox', { name: 'Your code', exact: true }).fill(code);
      await page.getByRole('button', { name: 'Run code', exact: true }).click();
    };
    await run(setup + '\n' + display);
    await expect(feedback).toContainText('case-sensitive');
    await expect(feedback).toContainText('Total');
    await expect(feedback).not.toContainText('quotes');
    await run(setup + '\n' + display.replace('total', 'Total'));
    await expect(feedback).toHaveText('Output 5');
    await run(bad);
    await expect(feedback).toContainText(good);
    await expectNoHorizontalOverflow(page);
    await run(good);
    await expect(feedback).toHaveText('Output Hi');
  });
}
