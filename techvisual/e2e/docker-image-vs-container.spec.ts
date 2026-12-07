import { expect, test } from '@playwright/test';
import { lessonUrl } from './urls';
import { PUBLISHED_LANGUAGES } from '../src/i18n/languages';
import en from '../content/docker-image-vs-container/en.json' with { type: 'json' };
import te from '../content/docker-image-vs-container/te.json' with { type: 'json' };
import { beginner } from '../src/lessons/docker-image-vs-container/beginner';
import { diagram } from '../src/lessons/docker-image-vs-container/diagram';
import { standardLessonTests } from './lesson-helpers';

const CONTENT = { en, te } as const;
const ID = 'docker-image-vs-container';

for (const lang of PUBLISHED_LANGUAGES) {
  standardLessonTests({
    id: ID,
    lang,
    content: CONTENT[lang],
    diagram,
    beginner,
    interact: async (page) => {
      await page.getByTestId('write-web-1').click();
      await page.getByTestId('crash-web-1').click();
      await page.getByTestId('docker-change-deps').check();
    },
  });

  test.describe(`${ID} panels (${lang})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(lessonUrl(ID));
    });

    test('diagram shows the container being removed and replaced', async ({ page }) => {
      await page.getByTestId('view-technical').click();
      const c1 = page.locator('[data-node="c1"]');
      await expect(c1).toHaveAttribute('data-state', 'degraded');
      for (let i = 0; i < 8; i++) await page.getByTestId('ctrl-next').click();
      await expect(c1).toHaveAttribute('data-state', 'down');
      await expect(c1.locator('[data-note]')).toHaveText(CONTENT[lang].strings['note.fileLost']);
      await page.getByTestId('ctrl-next').click();
      await expect(c1).toHaveAttribute('data-state', 'healthy');
    });

    test('experiment updates disk use and rebuilt layers live', async ({ page }) => {
      const disk = page.getByTestId('exp-disk');
      // Defaults: 3 containers, 300 MB image, 20 MB each.
      await expect(disk).toHaveAttribute('data-total', '360');
      await expect(disk).toHaveAttribute('data-saved', '600');
      await page.getByTestId('exp-containers').fill('10');
      await expect(disk).toHaveAttribute('data-total', '500');
      await expect(page.locator('[data-layer="deps"]')).toHaveAttribute('data-status', 'cached');
      await page.getByTestId('docker-change-deps').check();
      await expect(page.locator('[data-layer="deps"]')).toHaveAttribute('data-status', 'rebuilt');
      await expect(page.locator('[data-layer="base"]')).toHaveAttribute('data-status', 'cached');
    });

    test('break: crash keeps files, remove loses them, volume and restart policy recover', async ({ page }) => {
      const web1 = page.getByTestId('container-web-1');
      await page.getByTestId('write-web-1').click();
      await page.getByTestId('write-web-1').click();
      await expect(web1).toHaveAttribute('data-files', '2');
      await page.getByTestId('crash-web-1').click();
      await expect(web1).toHaveAttribute('data-status', 'exited');
      await page.getByTestId('start-web-1').click();
      await expect(web1).toHaveAttribute('data-status', 'running');
      await expect(web1).toHaveAttribute('data-files', '2');

      await page.getByTestId('break-restart-policy').check();
      await page.getByTestId('crash-web-1').click();
      await page.getByTestId('break-wait').click();
      await expect(web1).toHaveAttribute('data-status', 'running');

      await page.getByTestId('remove-web-1').click();
      await expect(web1).toHaveCount(0);
      await expect(page.getByTestId('break-log').locator('[data-type="removed"]')).toHaveCount(1);
      await expect(page.getByTestId('break-image')).toBeVisible();

      await page.getByTestId('break-volume').check();
      await page.getByTestId('break-run-container').click();
      await page.getByTestId('write-web-2').click();
      await expect(page.getByTestId('break-volume-files')).toHaveAttribute('data-files', '1');
      await page.getByTestId('remove-web-2').click();
      await page.getByTestId('break-run-container').click();
      await expect(page.getByTestId('break-volume-files')).toHaveAttribute('data-files', '1');
      await expect(page.getByTestId('container-web-3')).toHaveAttribute('data-status', 'running');
    });
  });
}
