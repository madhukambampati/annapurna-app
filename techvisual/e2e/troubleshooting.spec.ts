import { expect, test } from '@playwright/test';
import { findScenario } from '../src/data/scenarios';
import { availableCommands, keyEvidence } from '../src/platform/scenario/scenario';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

test.describe('Troubleshooting scenarios', () => {
  test('index lists scenarios grouped by topic', async ({ page }) => {
    await page.goto('/troubleshooting');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Production troubleshooting');
    await expect(page.getByTestId('scenario-progress')).toContainText('0 of 32');
    await expect(page.getByTestId('scenarios-kubernetes').getByRole('listitem')).toHaveCount(6);
    await expectNoA11yViolations(page);
    await expectNoHorizontalOverflow(page);
  });

  test('investigate, use a hint, answer and see the debrief', async ({ page }) => {
    await page.goto('/troubleshooting/crashloopbackoff');
    await expect(page.getByTestId('scenario-alert')).toBeVisible();

    await page.getByTestId('terminal-input').fill('help');
    await page.getByTestId('terminal-input').press('Enter');
    await expect(page.getByTestId('terminal-output')).toContainText('Commands that return output');
    await page.getByTestId('terminal-input').fill('rm -rf /');
    await page.getByTestId('terminal-input').press('Enter');
    await expect(page.getByTestId('terminal-output')).toContainText('no output for this command');

    await page.getByTestId('show-hint').click();
    await expect(page.getByTestId('hints').getByRole('listitem')).toHaveCount(1);

    // The choices stay locked until the key evidence has been gathered.
    await expect(page.getByTestId('root-cause-locked')).toBeVisible();
    await expect(page.getByTestId('root-cause-choice-0')).toBeDisabled();
    for (const cmd of ['kubectl get pods', 'kubectl logs orders-7d9f8c6b5-2kqzt --previous', 'kubectl get secrets -n shop']) {
      await page.getByTestId('terminal-input').fill(cmd);
      await page.getByTestId('terminal-input').press('Enter');
    }
    await expect(page.getByTestId('root-cause-locked')).toHaveCount(0);

    // A wrong root cause gives feedback and stays on the step.
    const wrong = page.locator('[data-testid^="root-cause-choice-"]');
    const count = await wrong.count();
    let rightIndex = -1;
    for (let i = 0; i < count; i++) {
      await page.getByTestId(`root-cause-choice-${i}`).click();
      if ((await page.getByTestId(`root-cause-choice-${i}`).getAttribute('data-correct')) === 'true') {
        rightIndex = i;
        break;
      }
      await expect(page.getByTestId('root-cause-feedback')).toContainText('Not quite.');
    }
    expect(rightIndex).toBeGreaterThanOrEqual(0);

    const fixes = page.locator('[data-testid^="fix-choice-"]');
    for (let i = 0; i < (await fixes.count()); i++) {
      await page.getByTestId(`fix-choice-${i}`).click();
      if ((await page.getByTestId(`fix-choice-${i}`).getAttribute('data-correct')) === 'true') break;
    }
    // Kubernetes scenarios add a repair stage: apply the fix, then verify with a fresh check.
    await expect(page.getByTestId('step-repair')).toBeVisible();
    await expect(page.getByTestId('debrief')).toHaveCount(0);
    await page.getByTestId('repair-action-rollback').click();
    await page.getByTestId('repair-verify').click();
    await expect(page.getByTestId('repair-check')).toHaveAttribute('data-outcome', 'mitigated');
    await page.getByTestId('repair-reset').click();
    await expect(page.getByTestId('repair-state')).toContainText('No changes applied');
    await expect(page.getByTestId('repair-check')).toHaveCount(0);
    await page.getByTestId('repair-verify').click();
    await expect(page.getByTestId('repair-check')).toHaveAttribute('data-outcome', 'failing');
    await page.getByTestId('repair-action-rollback').click();
    await page.getByTestId('repair-verify').click();
    await page.getByTestId('repair-action-secret').click();
    await expect(page.getByTestId('repair-check')).toHaveCount(0);
    await expect(page.getByTestId('debrief')).toHaveCount(0);
    await page.getByTestId('repair-verify').click();
    await expect(page.getByTestId('debrief')).toBeVisible();
    await expect(page.getByTestId('solve-stats')).toContainText('1 hint used');
    await expectNoA11yViolations(page);
    await expectNoHorizontalOverflow(page);

    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('techvisual.progress.v2') ?? '{}'));
    expect(saved.scenarios.crashloopbackoff.hintsUsed).toBe(1);

    await page.goto('/troubleshooting');
    await expect(page.getByTestId('scenario-progress')).toContainText('1 of 32');
  });

  for (const id of ['imagepullbackoff', 's3-access-denied', 'connection-pool-exhausted', 'database-deadlock', 'api-401-expired-token', 'cors-error']) {
    test(`${id} keeps hints and solved evidence inside the viewport`, async ({ page, isMobile }) => {
      const scenario = findScenario(id)!;
      await page.setViewportSize({ width: isMobile ? 375 : 430, height: 795 });
      await page.goto(`/troubleshooting/${id}`);
      for (let index = 0; index < scenario.hints.length; index++) await page.getByTestId('show-hint').click();
      await expectNoHorizontalOverflow(page);
      const commands = availableCommands(scenario);
      for (const index of keyEvidence(scenario)) {
        await page.getByTestId('terminal-input').fill(commands[index]!);
        await page.getByTestId('terminal-input').press('Enter');
      }
      await page.getByTestId(`root-cause-choice-${scenario.rootCause.findIndex((choice) => choice.correct)}`).click();
      await page.getByTestId(`fix-choice-${scenario.fix.findIndex((choice) => choice.correct)}`).click();
      if (id === 'imagepullbackoff') {
        await page.getByTestId('repair-action-tag').click();
        await page.getByTestId('repair-verify').click();
      }
      await expect(page.getByTestId('debrief')).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await expectNoHorizontalOverflow(page);
      await page.setViewportSize({ width: 320, height: 795 });
      await expectNoHorizontalOverflow(page);
    });
  }

  test('suggestion chips run evidence commands', async ({ page }) => {
    await page.goto('/troubleshooting/disk-full');
    await page.getByTestId('terminal-input').fill('df -h');
    await page.getByTestId('terminal-input').press('Enter');
    await expect(page.getByTestId('evidence-count')).toContainText(/Evidence collected: [1-9]/);
  });

  test('unknown scenario is a 404 page', async ({ page }) => {
    await page.goto('/troubleshooting/does-not-exist');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/not found/i);
  });
});
