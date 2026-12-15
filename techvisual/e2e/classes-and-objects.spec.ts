import { expect, test } from '@playwright/test';
import { lessonUrl } from './urls';
import { PUBLISHED_LANGUAGES } from '../src/i18n/languages';
import en from '../content/classes-and-objects/en.json' with { type: 'json' };
import te from '../content/classes-and-objects/te.json' with { type: 'json' };
import { beginner } from '../src/lessons/classes-and-objects/beginner';
import { diagram } from '../src/lessons/classes-and-objects/diagram';
import { standardLessonTests } from './lesson-helpers';

const CONTENT = { en, te } as const;
const ID = 'classes-and-objects';

for (const lang of PUBLISHED_LANGUAGES) {
  standardLessonTests({
    id: ID,
    lang,
    content: CONTENT[lang],
    diagram,
    beginner,
    interact: async (page) => {
      await page.getByTestId('oop-deposit').click();
      await page.getByTestId('oop-action-withdraw').click();
    },
  });

  test.describe(`${ID} panels (${lang})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(lessonUrl(ID));
    });

    test('diagram reveals objects and the subclass step by step', async ({ page }) => {
      await page.getByTestId('view-technical').click();
      await expect(page.locator('[data-node="account"]')).toBeVisible();
      await expect(page.locator('[data-node="a"]')).toHaveCount(0);
      await expect(page.locator('[data-node="savings"]')).toHaveCount(0);
      await page.getByTestId('ctrl-next').click();
      await expect(page.locator('[data-node="a"]')).toBeVisible();
      for (let i = 0; i < 4; i++) await page.getByTestId('ctrl-next').click();
      await expect(page.locator('[data-node="savings"]')).toBeVisible();
      for (let i = 0; i < 2; i++) await page.getByTestId('ctrl-next').click();
      await expect(page.locator('[data-node="s"] [data-note]')).toHaveText(CONTENT[lang].strings['note.balance1010']);
    });

    test('experiment: a copied reference shares the object, a copied object does not', async ({ page }) => {
      const memory = page.getByTestId('oop-memory');
      await page.getByTestId('oop-deposit').click();
      await expect(page.locator('[data-object="1"]')).toHaveAttribute('data-balance', '100');

      await page.getByTestId('oop-ref').click(); // b = a
      await expect(memory).toHaveAttribute('data-objects', '1');
      await expect(memory).toHaveAttribute('data-variables', '2');
      await page.getByTestId('oop-var-b').check();
      await expect(page.getByTestId('oop-shared')).toHaveAttribute('data-shared', 'a');
      await page.getByTestId('oop-deposit').click(); // through b
      await expect(page.locator('[data-object="1"]')).toHaveAttribute('data-balance', '200');

      await page.getByTestId('oop-copy').click(); // c = b.copy()
      await expect(memory).toHaveAttribute('data-objects', '2');
      await page.getByTestId('oop-var-c').check();
      await expect(page.getByTestId('oop-shared')).toHaveAttribute('data-shared', '');
      await page.getByTestId('oop-deposit').click();
      await expect(page.locator('[data-object="2"]')).toHaveAttribute('data-balance', '300');
      await expect(page.locator('[data-object="1"]')).toHaveAttribute('data-balance', '200');

      await page.getByTestId('oop-new').click(); // d
      await expect(page.getByTestId('oop-new')).toBeDisabled();
      await page.getByTestId('oop-reset').click();
      await expect(memory).toHaveAttribute('data-variables', '1');
    });

    test('checks zero and negative withdrawals even when the balance stays positive', async ({ page }) => {
      const balance = page.getByTestId('oop-balance');
      await page.getByTestId('oop-action-withdrawNegative').click();
      await expect(balance).toHaveAttribute('data-balance', '400');
      await expect(page.getByTestId('oop-invariant')).toHaveAttribute('data-valid', 'false');
      await page.getByTestId('oop-encapsulation').click();
      await page.getByTestId('oop-account-reset').click();
      for (const action of ['withdrawNegative', 'withdrawZero']) {
        await page.getByTestId(`oop-action-${action}`).click();
        await expect(balance).toHaveAttribute('data-balance', '300');
      }
      await expect(page.getByTestId('oop-log').locator('[data-type="rejected"]')).toHaveCount(2);
    });

    test('break: a public balance goes negative; encapsulation protects it', async ({ page }) => {
      const balance = page.getByTestId('oop-balance');
      const invariant = page.getByTestId('oop-invariant');
      await expect(balance).toHaveAttribute('data-balance', '300');
      await page.getByTestId('oop-action-withdraw').click();
      await expect(balance).toHaveAttribute('data-balance', '-200');
      await expect(invariant).toHaveAttribute('data-valid', 'false');
      await page.getByTestId('oop-action-setDirectly').click();
      await expect(balance).toHaveAttribute('data-balance', '-1000');

      await page.getByTestId('oop-encapsulation').click();
      await page.getByTestId('oop-account-reset').click();
      await expect(invariant).toHaveAttribute('data-valid', 'true');
      for (const a of ['withdraw', 'depositNegative', 'setDirectly']) await page.getByTestId(`oop-action-${a}`).click();
      await expect(balance).toHaveAttribute('data-balance', '300');
      await expect(invariant).toHaveAttribute('data-valid', 'true');
      const log = page.getByTestId('oop-log');
      await expect(log.locator('[data-type="rejected"]')).toHaveCount(2);
      await expect(log.locator('[data-type="compileError"]')).toHaveCount(1);
      await page.getByTestId('oop-action-deposit').click();
      await expect(balance).toHaveAttribute('data-balance', '400');
    });
  });
}
