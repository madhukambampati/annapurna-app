import { expect, test } from '@playwright/test';
import { lessonUrl } from './urls';
import { PUBLISHED_LANGUAGES } from '../src/i18n/languages';
import en from '../content/hashing/en.json' with { type: 'json' };
import te from '../content/hashing/te.json' with { type: 'json' };
import { beginner } from '../src/lessons/hashing/beginner';
import { diagram } from '../src/lessons/hashing/diagram';
import { standardLessonTests } from './lesson-helpers';

const CONTENT = { en, te } as const;
const ID = 'hashing';

for (const lang of PUBLISHED_LANGUAGES) {
  standardLessonTests({
    id: ID,
    lang,
    content: CONTENT[lang],
    diagram,
    beginner,
    interact: async (page) => {
      await page.getByTestId('hash-fn-length').check();
      await page.getByTestId('hash-insert').click();
    },
  });

  test.describe(`${ID} panels (${lang})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(lessonUrl(ID));
    });

    test('diagram hashes a key to a bucket and shows a collision', async ({ page }) => {
      await page.getByTestId('view-technical').click();
      const slot1 = page.locator('[data-node="slot1"]');
      await page.getByTestId('ctrl-next').click();
      await expect(page.locator('[data-node="hash"] [data-note]')).toHaveText(CONTENT[lang].strings['note.hashAsha']);
      await page.getByTestId('ctrl-next').click();
      await expect(slot1.locator('[data-note]')).toHaveText(CONTENT[lang].strings['note.slotAsha']);
      for (let i = 0; i < 2; i++) await page.getByTestId('ctrl-next').click();
      await expect(slot1).toHaveAttribute('data-state', 'degraded');
      await expect(slot1.locator('[data-note]')).toHaveText(CONTENT[lang].strings['note.slotAshaMira']);
    });

    test('experiment: a weak hash clusters keys, too few buckets raise the load factor', async ({ page }) => {
      const stats = page.getByTestId('hash-stats');
      const status = page.getByTestId('hash-status');
      await expect(status).toHaveAttribute('data-status', 'spread');
      await expect(page.getByTestId('hash-buckets').locator('li')).toHaveCount(16);

      await page.getByTestId('hash-fn-length').check();
      await expect(status).toHaveAttribute('data-status', 'clustered');
      await expect(stats).toHaveAttribute('data-longest', '5');

      await page.getByTestId('hash-fn-good').check();
      await page.getByTestId('hash-keys').fill('24');
      await page.getByTestId('hash-size').fill('32');
      await expect(stats).toHaveAttribute('data-load', '0.75');
      await expect(stats).toHaveAttribute('data-longest', '3');
      await expect(status).toHaveAttribute('data-status', 'spread');

      await page.getByTestId('hash-size').fill('16');
      await expect(stats).toHaveAttribute('data-load', '1.50');
      await expect(status).toHaveAttribute('data-status', 'full');
    });

    test('break: no resizing grows chains; a changed key loses its entry; immutable keys protect it', async ({ page }) => {
      const stats = page.getByTestId('hash-break-stats');
      const status = page.getByTestId('hash-break-status');
      const log = page.getByTestId('hash-log');

      await page.getByTestId('hash-resize').click(); // off
      for (let i = 0; i < 6; i++) await page.getByTestId('hash-insert').click();
      await expect(stats).toHaveAttribute('data-size', '4');
      await expect(stats).toHaveAttribute('data-count', '24');
      await expect(stats).toHaveAttribute('data-longest', '9');
      await expect(status).toHaveAttribute('data-status', 'slow');

      await page.getByTestId('hash-resize').click(); // on, table emptied
      await expect(stats).toHaveAttribute('data-count', '0');
      await page.getByTestId('hash-insert').click();
      await expect(stats).toHaveAttribute('data-size', '8');
      await expect(log.locator('[data-type="resized"]')).toHaveCount(1);
      await page.getByTestId('hash-lookup').click();
      await expect(log.locator('[data-type="found"]')).toHaveCount(1);

      await page.getByTestId('hash-mutate').click();
      await expect(status).toHaveAttribute('data-status', 'lost');
      await page.getByTestId('hash-lookup').click();
      await expect(log.locator('[data-type="lost"]')).toHaveCount(1);
      await expect(stats).toHaveAttribute('data-count', '4');

      await page.getByTestId('hash-immutable').click();
      await page.getByTestId('hash-insert').click();
      await page.getByTestId('hash-mutate').click();
      await expect(log.locator('[data-type="blocked"]')).toHaveCount(1);
      await expect(status).toHaveAttribute('data-status', 'ok');
    });
  });
}
