import { expect, test } from '@playwright/test';
import { lessonUrl } from './urls';
import { PUBLISHED_LANGUAGES } from '../src/i18n/languages';
import en from '../content/kubernetes-node-failure/en.json' with { type: 'json' };
import te from '../content/kubernetes-node-failure/te.json' with { type: 'json' };
import { beginner } from '../src/lessons/kubernetes-node-failure/beginner';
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
    beginner,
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
      await page.getByTestId('view-technical').click();
      const n2 = page.locator('[data-node="n2"]');
      const n3 = page.locator('[data-node="n3"]');
      const api = page.locator('[data-node="api"]');
      await expect(n2).toHaveAttribute('data-state', 'healthy');
      for (let i = 0; i < 2; i++) await page.getByTestId('ctrl-next').click();
      await expect(n2).toHaveAttribute('data-state', 'degraded');
      await page.getByTestId('ctrl-next').click();
      await expect(n2).toHaveAttribute('data-state', 'down');
      await expect(api.locator('[data-note]')).toHaveText(en.strings['tech.note.endpoints2']);
      for (let i = 0; i < 5; i++) await page.getByTestId('ctrl-next').click();
      await expect(n3.locator('[data-note]')).toHaveText(CONTENT[lang].strings['note.web3and4']);
      await expect(api.locator('[data-note]')).toHaveText(en.strings['tech.note.endpoints3']);
      await page.getByTestId('ctrl-next').click();
      await expect(n2).toHaveAttribute('data-state', 'healthy');
      await expect(n2.locator('[data-note]')).toHaveText(CONTENT[lang].strings['note.noPods']);
    });

    test('break: a container crash restarts in place, a deleted pod is replaced, replicas reconcile', async ({ page }) => {
      const log = page.getByTestId('break-log');
      await page.getByTestId('pod-select').selectOption('web-1');
      await page.getByTestId('crash-container').click();
      await expect(log.locator('[data-type="containerRestarted"]')).toHaveCount(1);
      await expect(page.getByTestId('k8s-n1')).toContainText('web-1');
      await expect(log.locator('[data-type="podCreated"]')).toHaveCount(0);
      await page.getByTestId('delete-pod').click();
      await expect(page.getByTestId('break-working')).toHaveAttribute('data-count', '2');
      await page.getByTestId('break-next').click();
      await expect(log.locator('[data-type="podCreated"]')).toHaveCount(1);
      await expect(page.getByTestId('break-working')).toHaveAttribute('data-count', '3');
      await page.getByTestId('replicas-up').click();
      await page.getByTestId('replicas-up').click();
      await page.getByTestId('replicas-up').click();
      await page.getByTestId('replicas-up').click();
      await expect(page.getByTestId('break-desired')).toHaveAttribute('data-count', '7');
      await page.getByTestId('break-next').click();
      await expect(page.getByTestId('break-working')).toHaveAttribute('data-count', '6');
      await expect(page.getByTestId('break-pending')).toBeVisible();
      await page.getByTestId('replicas-down').click();
      await expect(page.getByTestId('break-pending')).toBeHidden();
      await expect(page.getByTestId('break-timing')).toBeVisible();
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
