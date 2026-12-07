import { expect, test } from '@playwright/test';
import { lessonUrl } from './urls';
import { PUBLISHED_LANGUAGES } from '../src/i18n/languages';
import en from '../content/stack-and-queue/en.json' with { type: 'json' };
import te from '../content/stack-and-queue/te.json' with { type: 'json' };
import { beginner } from '../src/lessons/stack-and-queue/beginner';
import { diagram } from '../src/lessons/stack-and-queue/diagram';
import { standardLessonTests } from './lesson-helpers';

const CONTENT = { en, te } as const;
const ID = 'stack-and-queue';

for (const lang of PUBLISHED_LANGUAGES) {
  standardLessonTests({
    id: ID,
    lang,
    content: CONTENT[lang],
    diagram,
    beginner,
    interact: async (page) => {
      await page.getByTestId('sq-add').click();
      await page.getByTestId('cs-call').click();
    },
  });

  test.describe(`${ID} panels (${lang})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(lessonUrl(ID));
    });

    test('diagram pushes and pops call frames, then serves a queue from the front', async ({ page }) => {
      await page.getByTestId('view-technical').click();
      const next = page.getByTestId('ctrl-next');
      await expect(page.locator('[data-node="f2"]')).toHaveCount(0);
      await next.click();
      await next.click();
      await expect(page.locator('[data-node="f3"]')).toBeVisible();
      await next.click();
      await expect(page.locator('[data-node="f3"]')).toHaveCount(0);
      await expect(page.locator('[data-node="f2"] [data-note]')).toHaveText(CONTENT[lang].strings['note.gotValue']);
      for (let i = 0; i < 4; i++) await next.click();
      await expect(page.locator('[data-node="j1"]')).toHaveCount(0);
      await expect(page.locator('[data-node="j2"] [data-note]')).toHaveText(CONTENT[lang].strings['note.front']);
    });

    test('experiment: the stack returns the newest item, the queue the oldest', async ({ page }) => {
      const status = page.getByTestId('sq-status');
      await page.getByTestId('sq-remove').click();
      await expect(status).toHaveAttribute('data-type', 'empty');
      for (let i = 0; i < 3; i++) await page.getByTestId('sq-add').click();
      await expect(page.getByTestId('sq-stack')).toHaveAttribute('data-items', '1,2,3');
      await page.getByTestId('sq-remove').click();
      await page.getByTestId('sq-remove').click();
      await expect(page.getByTestId('sq-stack-out')).toHaveAttribute('data-items', '3,2');
      await expect(page.getByTestId('sq-queue-out')).toHaveAttribute('data-items', '1,2');
      await expect(page.getByTestId('sq-stack')).toHaveAttribute('data-items', '1');
      await expect(page.getByTestId('sq-queue')).toHaveAttribute('data-items', '3');
      for (let i = 0; i < 6; i++) await page.getByTestId('sq-add').click();
      await expect(status).toHaveAttribute('data-type', 'full');
      await page.getByTestId('sq-reset').click();
      await expect(page.getByTestId('sq-stack')).toHaveAttribute('data-items', '');
    });

    test('break: a missing base case or deep recursion overflows; a loop does not', async ({ page }) => {
      const stack = page.getByTestId('cs-stack');
      await page.getByTestId('cs-call').click();
      await expect(page.getByTestId('cs-status')).toHaveAttribute('data-outcome', 'returned');
      await expect(stack).toHaveAttribute('data-depth', '5');
      await expect(page.getByTestId('cs-status')).toContainText('120');

      await page.getByTestId('cs-base').click();
      await page.getByTestId('cs-call').click();
      await expect(stack).toHaveAttribute('data-outcome', 'overflow');
      await expect(stack.locator('li')).toHaveCount(11);

      await page.getByTestId('cs-base').click();
      await page.getByTestId('cs-n').fill('12');
      await page.getByTestId('cs-call').click();
      await expect(stack).toHaveAttribute('data-outcome', 'overflow');

      await page.getByTestId('cs-loop').click();
      await page.getByTestId('cs-call').click();
      await expect(stack).toHaveAttribute('data-outcome', 'returned');
      await expect(stack).toHaveAttribute('data-depth', '1');
      await expect(page.getByTestId('cs-status')).toContainText('479001600');
      const log = page.getByTestId('cs-log');
      await expect(log.locator('[data-type="overflow"]')).toHaveCount(2);
      await expect(log.locator('[data-type="returned"]')).toHaveCount(2);
    });
  });
}
