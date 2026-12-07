import { expect, test } from '@playwright/test';
import { lessonUrl } from './urls';
import { PUBLISHED_LANGUAGES } from '../src/i18n/languages';
import en from '../content/linked-list/en.json' with { type: 'json' };
import te from '../content/linked-list/te.json' with { type: 'json' };
import { beginner } from '../src/lessons/linked-list/beginner';
import { diagram } from '../src/lessons/linked-list/diagram';
import { standardLessonTests } from './lesson-helpers';

const CONTENT = { en, te } as const;
const ID = 'linked-list';

for (const lang of PUBLISHED_LANGUAGES) {
  standardLessonTests({
    id: ID,
    lang,
    content: CONTENT[lang],
    diagram,
    beginner,
    interact: async (page) => {
      await page.getByTestId('ll-tail').click();
      await page.getByTestId('ll-traverse').click();
    },
  });

  test.describe(`${ID} panels (${lang})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(lessonUrl(ID));
    });

    test('diagram inserts a node by relinking pointers, then deletes one', async ({ page }) => {
      await page.getByTestId('view-technical').click();
      const next = page.getByTestId('ctrl-next');
      await expect(page.locator('[data-node="x"]')).toHaveCount(0);
      await expect(page.locator('[data-connector="a-b"]')).toHaveCount(1);
      for (let i = 0; i < 4; i++) await next.click();
      await expect(page.locator('[data-connector="a-b"]')).toHaveCount(0);
      await expect(page.locator('[data-connector="a-x"]')).toHaveCount(1);
      await expect(page.locator('[data-node="a"] [data-note]')).toHaveText(CONTENT[lang].strings['note.aNext15']);
      await next.click();
      await expect(page.locator('[data-node="b"]')).toHaveAttribute('data-state', 'down');
      await next.click();
      await expect(page.locator('[data-node="b"]')).toHaveCount(0);
      await expect(page.locator('[data-connector="x-c"]')).toHaveCount(1);
    });

    test('experiment: arrays win at indexing, lists at the front; a tail pointer helps appends', async ({ page }) => {
      const summary = page.getByTestId('ll-summary');
      await expect(summary).toHaveAttribute('data-list-wins', '2');
      await expect(summary).toHaveAttribute('data-array-wins', '3');
      await expect(page.locator('[data-op="access"]')).toHaveAttribute('data-winner', 'array');
      await expect(page.locator('[data-op="insertFront"]')).toHaveAttribute('data-winner', 'list');
      await expect(page.locator('[data-op="insertEnd"]')).toHaveAttribute('data-list', '100');
      await page.getByTestId('ll-tail').click();
      await expect(page.locator('[data-op="insertEnd"]')).toHaveAttribute('data-list', '1');
      await expect(summary).toHaveAttribute('data-array-wins', '2');
      await page.getByTestId('ll-n').fill('1000');
      await expect(page.locator('[data-op="insertFront"]')).toHaveAttribute('data-array', '1000');
    });

    test('break: wrong pointer order loses nodes; a cycle loops until it is detected', async ({ page }) => {
      const chain = page.getByTestId('ll-chain');
      const status = page.getByTestId('ll-status');
      await page.getByTestId('ll-insert-wrong').click();
      await expect(status).toHaveAttribute('data-status', 'lost');
      await expect(page.getByTestId('ll-lost')).toHaveAttribute('data-lost', '30,40');
      await expect(chain).toHaveAttribute('data-order', '10,20,25');
      await expect(page.getByTestId('ll-insert-right')).toBeDisabled();

      await page.getByTestId('ll-reset').click();
      await page.getByTestId('ll-insert-right').click();
      await expect(chain).toHaveAttribute('data-order', '10,20,25,30,40');
      await expect(status).toHaveAttribute('data-status', 'ok');

      await page.getByTestId('ll-reset').click();
      await page.getByTestId('ll-cycle').click();
      await expect(chain).toHaveAttribute('data-cycle', 'true');
      await page.getByTestId('ll-traverse').click();
      await expect(page.getByTestId('ll-output')).toHaveAttribute('data-outcome', 'stuck');
      await page.getByTestId('ll-detect').click();
      await page.getByTestId('ll-traverse').click();
      await expect(page.getByTestId('ll-output')).toHaveAttribute('data-outcome', 'detected');
      const log = page.getByTestId('ll-log');
      await expect(log.locator('[data-type="detected"]')).toContainText('20');
      await expect(log.locator('[data-type="insertWrong"]')).toHaveCount(1);
    });
  });
}
