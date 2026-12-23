// Workflows integrated from the Codex branch onto Claude's architecture:
// opt-in offline download, runnable checkout projects, the guided canary
// rollout and Kubernetes repair stages with fresh verification.
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow, lessonUrl } from './helpers';

const progress = (page: import('@playwright/test').Page) => page.evaluate(() => JSON.parse(localStorage.getItem('techvisual.progress.v2') ?? '{}'));

test.describe('Kubernetes repair stage', () => {
  async function reachRepair(page: import('@playwright/test').Page) {
    await page.goto('/troubleshooting/readiness-probe-failing');
    // Gather every command so the choices unlock.
    await page.getByTestId('terminal-input').fill('help');
    await page.getByTestId('terminal-input').press('Enter');
    const help = await page.getByTestId('terminal-output').innerText();
    const cmds = help.split('\n').map((l) => l.trim()).filter((l) => l.startsWith('kubectl') || l.startsWith('curl'));
    for (const cmd of cmds) {
      await page.getByTestId('terminal-input').fill(cmd);
      await page.getByTestId('terminal-input').press('Enter');
    }
    for (const step of ['root-cause', 'fix']) {
      const n = await page.locator(`[data-testid^="${step}-choice-"]`).count();
      for (let i = 0; i < n; i++) {
        await page.getByTestId(`${step}-choice-${i}`).click();
        if ((await page.getByTestId(`${step}-choice-${i}`).getAttribute('data-correct')) === 'true') break;
      }
    }
    await expect(page.getByTestId('step-repair')).toBeVisible();
  }

  test('mitigation does not close the incident; only a fresh check after the real fix does', async ({ page }) => {
    await reachRepair(page);
    await expect(page.getByTestId('debrief')).toHaveCount(0);

    await page.getByTestId('repair-verify').click();
    await expect(page.getByTestId('repair-check')).toHaveAttribute('data-outcome', 'failing');
    await expect(page.getByTestId('repair-check')).toContainText('0/1   Running');
    await expect(page.getByTestId('repair-verify')).toBeDisabled();

    await page.getByTestId('repair-action-noprobe').click();
    await expect(page.getByTestId('repair-check')).toHaveCount(0);
    await page.getByTestId('repair-verify').click();
    await expect(page.getByTestId('repair-check')).toHaveAttribute('data-outcome', 'mitigated');
    await expect(page.getByTestId('debrief')).toHaveCount(0);

    await page.getByTestId('repair-action-probe').click();
    await expect(page.getByTestId('debrief')).toHaveCount(0);
    await page.getByTestId('repair-verify').click();
    await expect(page.getByTestId('repair-check')).toHaveAttribute('data-outcome', 'healthy');
    await expect(page.getByTestId('repair-check')).toContainText('1/1   Running');
    await expect(page.getByTestId('debrief')).toBeVisible();
    expect((await progress(page)).scenarios['readiness-probe-failing']).toBeTruthy();
    await expectNoA11yViolations(page);
    await expectNoHorizontalOverflow(page);
  });
});

test.describe('Guided canary rollout', () => {
  test('needs fresh version-specific evidence, blocks a regression and allows rollback', async ({ page }) => {
    await page.goto(lessonUrl('canary-releases'));
    const g = page.getByTestId('guided-rollout');
    await g.scrollIntoViewIfNeeded();
    const advance = g.getByRole('button', { name: /Route 5%|Advance to next stage/ });
    const observe = g.getByRole('button', { name: 'Collect observation window' });
    const rollback = g.getByRole('button', { name: 'Roll back to stable' });

    await advance.click();
    await expect(advance).toBeDisabled();
    await expect(g.getByTestId('rollout-status')).toContainText('Collect a fresh observation of 2.4.0 at 5%');
    await observe.click();
    await expect(g.getByTestId('rollout-status')).toContainText('errors{version="2.4.0"}');
    await expect(g.getByTestId('rollout-status')).toContainText('promotion blocked');
    await expect(advance).toBeDisabled();
    await rollback.click();
    await expect(g.getByTestId('rollout-traffic')).toContainText('candidate 2.4.0 receives 0%');
    await expect(g.getByTestId('rollout-goals')).toContainText('✓ Observe the 2.4.0 regression');

    await g.getByLabel('Release candidate').selectOption('healthy');
    for (const stage of [5, 25, 100]) {
      await advance.click();
      await expect(g.getByTestId('rollout-traffic')).toContainText(`receives ${stage}%`);
      if (stage < 100) await expect(advance).toBeDisabled();
      await observe.click();
      await expect(g.getByTestId('rollout-status')).toContainText('stage gate passed');
    }
    await expect(g.getByTestId('rollout-goals')).toContainText('✓ Promote 2.4.1');
    expect((await progress(page)).checklists['lesson-canary-releases-rollout'].sort()).toEqual(['hold', 'promote']);
    await expectNoA11yViolations(page);
    await expectNoHorizontalOverflow(page);
  });
});

test.describe('Runnable checkout projects', () => {
  test('contract workbench catches the seeded defect and offers the starter', async ({ page }) => {
    await page.goto('/projects/checkout-api-contract');
    const wb = page.getByTestId('workbench');
    for (const [price, qty, expected] of [[150, 1, 150], [150, 2, 300]]) {
      await wb.getByLabel('Unit price in cents').fill(String(price));
      await wb.getByLabel('Quantity').fill(String(qty));
      await wb.getByLabel('Expected subtotal in cents').fill(String(expected));
      await wb.getByRole('button', { name: 'Add case' }).click();
    }
    await wb.getByRole('button', { name: 'Run cases' }).click();
    await expect(wb.getByTestId('contract-result')).toContainText('Validation passed');
    await expect(wb.getByTestId('contract-result')).toContainText('(caught)');
    expect((await progress(page)).checklists['project-checkout-api-contract']).toContain('workbench');

    const download = page.waitForEvent('download');
    await page.getByTestId('starters').getByRole('link', { name: 'Node.js contract test starter' }).click();
    const file = await (await download).path();
    expect(await readFile(file, 'utf8')).toContain('const regression = true;');
    await expectNoA11yViolations(page);
    await expectNoHorizontalOverflow(page);
  });

  test('browser fixture shows the seeded quantity defect and the readiness fixture waits for the quote', async ({ page }) => {
    await page.goto('/projects/checkout-browser-automation');
    const subtotal = page.getByRole('status', { name: 'Displayed subtotal' });
    await page.getByRole('button', { name: 'Add one item' }).click();
    await expect(subtotal).toHaveText('150 cents');
    await page.getByLabel('Checkout candidate').selectOption('fixed');
    await page.getByRole('button', { name: 'Add one item' }).click();
    await expect(subtotal).toHaveText('300 cents');

    // The same steps the downloadable readiness spec runs.
    await page.getByLabel('Quote timing').selectOption('slow');
    await page.getByRole('button', { name: 'Request two-item quote' }).click();
    await expect(page.getByRole('status', { name: 'Quote status' })).toHaveText('300 cents', { timeout: 3000 });

    await page.getByRole('checkbox', { name: 'Assert 300 cents after adding an item' }).check();
    await page.getByRole('checkbox', { name: 'Assert 150 cents in a fresh cart' }).check();
    await page.getByRole('button', { name: 'Run selected checks' }).click();
    await page.getByRole('button', { name: 'Replay the failed test' }).click();
    await page.getByRole('radio', { name: /reads the quote before it is ready/ }).check();
    await page.getByRole('button', { name: 'Check diagnosis' }).click();
    await page.getByRole('button', { name: 'Verify readiness and subtotal' }).click();
    await expect(page.getByText('Investigation complete.')).toBeVisible();
    await expect.poll(async () => (await progress(page)).checklists?.['project-checkout-browser-automation'] ?? []).toContain('workbench');
    await expect(page.getByTestId('starters').getByRole('link')).toHaveCount(3);
    await expectNoA11yViolations(page);
    await expectNoHorizontalOverflow(page);
  });

  test('release evidence: hold on gaps, accept a covered matrix and download the report', async ({ page }) => {
    await page.goto('/projects/checkout-release-evidence');
    const wb = page.getByTestId('workbench');
    await wb.getByRole('button', { name: 'Run the release matrix' }).click();
    await wb.getByRole('radio', { name: /Recommend the corrected candidate/ }).check();
    await wb.getByRole('button', { name: 'Check release decision' }).click();
    await expect(wb.getByRole('status')).toContainText('does not follow');

    await wb.getByRole('checkbox', { name: 'Narrow viewport' }).check();
    await wb.getByRole('checkbox', { name: 'Busy CI runner' }).check();
    await wb.getByRole('radio', { name: 'Wait for readiness and check the subtotal' }).check();
    await wb.getByRole('checkbox', { name: 'Include the two-item regression case' }).check();
    await wb.getByRole('button', { name: 'Run the release matrix' }).click();
    await wb.getByRole('radio', { name: /Recommend the corrected candidate/ }).check();
    await wb.getByRole('button', { name: 'Check release decision' }).click();
    await expect(wb.getByRole('status')).toContainText('Release evidence accepted');
    const download = page.waitForEvent('download');
    await wb.getByRole('button', { name: 'Download Markdown evidence' }).click();
    const d = await download;
    expect(d.suggestedFilename()).toBe('techvisual-checkout-release-evidence.md');
    const md = await readFile((await d.path())!, 'utf8');
    expect(md).toContain('# Checkout release evidence');
    expect(md).toContain('Incorrect subtotal');
    expect((await progress(page)).checklists['project-checkout-release-evidence'].sort()).toEqual(['report', 'workbench']);
    await expectNoA11yViolations(page);
  });
});

test.describe('Offline download', () => {
  test.skip(({ isMobile }) => isMobile, 'Service worker flow is browser-level; one viewport is enough.');

  test('saved pages reload offline with progress, and the download can be removed', async ({ page, context }) => {
    // Saved learning data that must survive the download, offline use and removal.
    await page.goto('/projects/checkout-api-contract');
    await page.getByTestId('project-steps').locator('[data-item="local"]').check();
    await page.goto('/my-learning');
    await page.getByTestId('offline-panel').getByRole('button', { name: 'Download offline lessons' }).click();
    await expect(page.getByTestId('offline-panel').getByRole('status')).toContainText('Offline download ready', { timeout: 30_000 });
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    const saved = (p: { checklists?: Record<string, string[]> }) => p.checklists?.['project-checkout-api-contract'] ?? [];
    expect(saved(await progress(page))).toEqual(['local']);

    // Files are kept compressed. Each must come back exactly as the site serves
    // it: a query string skips the saved copy and reads the original.
    const pack = await page.evaluate(async () => {
      const name = (await caches.keys()).find(k => k.startsWith('techvisual-offline-'))!;
      const cache = await caches.open(name);
      const waiting = [...await cache.keys()].map(request => new URL(request.url).pathname);
      const result = { files: waiting.length, bytes: 0, different: [] as string[] };
      await Promise.all(Array.from({ length: 8 }, async () => {
        for (let path; (path = waiting.shift());) {
          result.bytes += (await (await cache.match(path))!.blob()).size;
          const [copy, original] = await Promise.all([fetch(path), fetch(path + '?original')]);
          const [a, b] = (await Promise.all([copy.arrayBuffer(), original.arrayBuffer()])).map(x => new Uint8Array(x));
          const same = a!.length === b!.length && a!.every((byte, i) => byte === b![i])
            && copy.headers.get('content-type') === original.headers.get('content-type');
          if (!same) result.different.push(path);
        }
      }));
      return result;
    });
    expect(pack.files).toBeGreaterThan(500);
    expect(pack.different).toEqual([]);
    expect(pack.bytes).toBeLessThan(5 * 1024 * 1024);

    await context.setOffline(true);
    await page.goto('/programming/python?unit=build');
    await page.getByLabel(/Your Python from line/).fill('print(qty)');
    await page.getByRole('button', { name: 'Check all 5 cases' }).click();
    await expect(page.getByText('5 of 5 cases passed.')).toBeVisible();
    await page.goto('/');
    const artwork = page.locator('img[src*="web-stack"]').first();
    await artwork.scrollIntoViewIfNeeded();
    await expect.poll(() => artwork.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await page.goto('/labs/docker#guided');
    const command = page.getByTestId('practice-terminal-input');
    await command.fill('docker images');
    await command.press('Enter');
    await expect(page.getByTestId('practice-progress')).toHaveText('1 of 5');
    await expect(page.getByTestId('practice-scene')).toContainText('Image found');
    await page.goto(lessonUrl('kubernetes-node-failure'));
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/node/i);
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/node/i);
    await page.goto('/projects/checkout-browser-automation');
    await page.getByRole('button', { name: 'Add one item' }).click();
    await expect(page.getByRole('status', { name: 'Displayed subtotal' })).toHaveText('150 cents');
    await page.goto('/my-learning');
    await expect(page.getByTestId('offline-panel')).toBeVisible();
    await page.goto('/projects/checkout-api-contract');
    await expect(page.getByTestId('project-steps').locator('[data-item="local"]')).toBeChecked();

    await context.setOffline(false);
    await page.goto('/my-learning');
    await page.getByTestId('offline-panel').getByRole('button', { name: 'Remove offline download' }).click();
    await expect(page.getByTestId('offline-panel').getByRole('status')).toContainText('Offline download removed');
    expect(await page.evaluate(async () => (await caches.keys()).filter((k) => k.startsWith('techvisual-offline-')))).toEqual([]);
    expect(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)).toBe(0);
    expect(saved(await progress(page))).toEqual(['local']);
  });
});
