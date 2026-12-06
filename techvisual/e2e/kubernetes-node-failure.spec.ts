import { expect, test } from '@playwright/test';
import { lessonUrl } from './urls';
import { PUBLISHED_LANGUAGES } from '../src/i18n/languages';
import en from '../content/kubernetes-node-failure/en.json' with { type: 'json' };
import te from '../content/kubernetes-node-failure/te.json' with { type: 'json' };
import { diagram } from '../src/lessons/kubernetes-node-failure/diagram';
import { standardLessonTests } from './lesson-helpers';

const CONTENT = { en, te } as const;
const ID = 'kubernetes-node-failure';

for (const lang of PUBLISHED_LANGUAGES) {
  standardLessonTests({
    id: ID,
    lang,
    content: CONTENT[lang],
    diagram,
    interact: async (page) => {
      await page.getByTestId('fail-n2').click();
      await page.getByTestId('exp-spread').click();
    },
  });

  test.describe(`${ID} panels (${lang})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(lessonUrl(ID));
    });

    test('diagram shows node 2 failing, its pod replaced and the node returning empty', async ({ page }) => {
      const n2 = page.locator('[data-node="n2"]');
      const n3 = page.locator('[data-node="n3"]');
      await expect(n2).toHaveAttribute('data-state', 'healthy');
      for (let i = 0; i < 2; i++) await page.getByTestId('ctrl-next').click();
      await expect(n2).toHaveAttribute('data-state', 'degraded');
      for (let i = 0; i < 2; i++) await page.getByTestId('ctrl-next').click();
      await expect(n2).toHaveAttribute('data-state', 'down');
      for (let i = 0; i < 3; i++) await page.getByTestId('ctrl-next').click();
      await expect(n3.locator('[data-note]')).toHaveText(CONTENT[lang].strings['note.web3and4']);
      for (let i = 0; i < 2; i++) await page.getByTestId('ctrl-next').click();
      await expect(n2).toHaveAttribute('data-state', 'healthy');
      await expect(n2.locator('[data-note]')).toHaveText(CONTENT[lang].strings['note.noPods']);
    });

    test('experiment: spreading replicas reduces what one node failure takes down', async ({ page }) => {
      const failure = page.getByTestId('exp-failure');
      // Defaults: 3 nodes, 6 replicas, 4 pods per node, no spreading.
      await expect(failure).toHaveAttribute('data-lost', '4');
      await expect(failure).toHaveAttribute('data-during', '33');
      await page.getByTestId('exp-spread').click();
      await expect(failure).toHaveAttribute('data-lost', '2');
      await expect(failure).toHaveAttribute('data-during', '67');
      await page.getByTestId('exp-nodes').fill('2');
      await expect(failure).toHaveAttribute('data-after', '67');
      await page.getByTestId('exp-replicas').fill('12');
      await expect(page.getByTestId('exp-pending')).toBeVisible();
    });

    test('break: failed node goes NotReady, pods are evicted and rescheduled, node recovers', async ({ page }) => {
      await page.getByTestId('k8s-eviction-30').check();
      await page.getByTestId('fail-n2').click();
      const n2 = page.getByTestId('k8s-n2');
      await expect(n2).toHaveAttribute('data-up', 'false');
      await expect(n2).toHaveAttribute('data-ready', 'true');
      await expect(page.getByTestId('break-working')).toHaveAttribute('data-count', '2');
      await expect(page.getByTestId('break-ready')).toHaveAttribute('data-count', '3');
      for (let i = 0; i < 5; i++) await page.getByTestId('break-next').click();
      await expect(n2).toHaveAttribute('data-ready', 'false');
      await expect(page.getByTestId('break-ready')).toHaveAttribute('data-count', '2');
      for (let i = 0; i < 3; i++) await page.getByTestId('break-next').click();
      await expect(page.getByTestId('break-working')).toHaveAttribute('data-count', '3');
      await expect(n2).toHaveAttribute('data-pods', '0');
      await expect(page.getByTestId('break-log').locator('[data-type="podScheduled"]')).toHaveCount(1);
      await page.getByTestId('restart-n2').click();
      await page.getByTestId('break-next').click();
      await expect(n2).toHaveAttribute('data-ready', 'true');
      await expect(n2).toHaveAttribute('data-pods', '0');
      await page.getByTestId('break-reset').click();
      await expect(page.getByTestId('break-time')).toContainText('0');
      await expect(n2).toHaveAttribute('data-pods', '1');
    });

    test('break: losing two nodes leaves a replacement pod Pending', async ({ page }) => {
      await page.getByTestId('k8s-eviction-30').check();
      await page.getByTestId('fail-n1').click();
      await page.getByTestId('fail-n2').click();
      for (let i = 0; i < 8; i++) await page.getByTestId('break-next').click();
      await expect(page.getByTestId('break-pending')).toBeVisible();
      await expect(page.getByTestId('break-working')).toHaveAttribute('data-count', '2');
    });
  });
}
