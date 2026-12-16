import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

test('a learner measures interference, prepares a Bell pair and diagnoses readout errors', async ({ page }) => {
  await page.goto('/labs/quantum-circuits');
  const lab = page.getByTestId('quantum-circuits-lab');
  const task = (id: string) => lab.locator('[data-task="' + id + '"]');
  const outcome = (bits: string) => lab.locator('[data-outcome="' + bits + '"]');
  const gate = (name: string) => lab.locator('[data-gate="' + name + '"]');
  const measure = lab.getByRole('button', { name: 'Measure 1,000 shots' });
  const evidence = lab.getByTestId('quantum-evidence');

  await expect(outcome('0')).toContainText('100%');
  await expect(gate('CNOT')).toBeDisabled();
  await lab.getByTestId('lab-starter-action').click();
  await expect(outcome('1')).toContainText('50%');
  await expect(task('split')).toHaveAttribute('data-done', 'false');
  await measure.click();
  await expect(task('split')).toHaveAttribute('data-done', 'true');

  await gate('Z').click();
  await expect(outcome('1')).toContainText('−0.707');
  await expect(outcome('1')).toContainText('50%');
  await expect(lab.locator('[data-count]')).toHaveCount(0);
  await gate('H').click();
  await expect(outcome('1')).toContainText('100%');
  await measure.click();
  await expect(outcome('1').locator('[data-count]')).toHaveAttribute('data-count', '1000');
  await expect(task('interfere')).toHaveAttribute('data-done', 'true');

  await lab.getByRole('button', { name: '2 qubits' }).click();
  await gate('H').click();
  await gate('CNOT').click();
  await expect(lab.getByTestId('quantum-state')).toContainText('Entangled');
  for (const bits of ['00', '11']) await expect(outcome(bits)).toContainText('50%');
  await measure.click();
  await expect(evidence).toContainText('No mismatches');
  await expect(task('entangle')).toHaveAttribute('data-done', 'true');
  const readout = lab.getByRole('slider', { name: 'Readout error per digit' });
  await expect(lab.locator('.range-endpoints > span')).toHaveText(['0%', (await readout.getAttribute('max')) + '%']);
  await readout.fill('10');
  await expect(readout).toHaveAttribute('aria-valuetext', '10%');
  await expect(lab.locator('[data-count]')).toHaveCount(0);
  await measure.click();
  await expect(evidence).toContainText('mismatches');
  for (const bits of ['01', '10']) {
    await expect(outcome(bits)).toContainText('0%');
    await expect(outcome(bits).locator('[data-count]')).toHaveAttribute('data-count', /^[1-9]\d*$/);
  }
  await expect(lab.locator('[data-done="true"]')).toHaveCount(4);
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);

  await lab.getByTestId('sim-reset').click();
  await expect(outcome('0')).toContainText('100%');
  await page.reload();
  await expect(lab.locator('[data-done="true"]')).toHaveCount(4);
  await lab.getByTestId('lab-start-over').click();
  await lab.getByTestId('lab-start-over-confirm').click();
  await expect(lab.locator('[data-done="true"]')).toHaveCount(0);
});

test('keyboard editing and replay stay in sync with the simulated state', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/labs/quantum-circuits');
  const lab = page.getByTestId('quantum-circuits-lab');
  const button = (name: string) => lab.getByRole('button', { name, exact: true });
  const flip = lab.locator('[data-gate="X"]');
  await button('2 qubits').press('Enter');
  await button('q1').press('Space');
  await flip.press('Enter');
  await expect(lab.locator('[data-outcome="01"]')).toContainText('100%');
  await lab.locator('[data-gate="CNOT"]').press('Enter');
  await expect(lab.locator('[data-outcome="11"]')).toContainText('100%');
  await button('Previous gate').click();
  await expect(lab.locator('[data-outcome="01"]')).toContainText('100%');
  await expect(button('Measure 1,000 shots')).toBeDisabled();
  await button('Next gate').click();
  await button('Replay').click();
  await expect(button('Replay')).toBeVisible({ timeout: 8_000 });
  await expect(lab.locator('[data-outcome="11"]')).toContainText('100%');
  await button('Rotate view').click();
  await expect(lab.locator('[data-outcome="11"]')).toContainText('100%');
  await button('Undo last').click();
  await expect(lab.locator('[data-outcome="01"]')).toContainText('100%');
  await button('Clear gates').click();
  await expect(lab.locator('[data-outcome="00"]')).toContainText('100%');
  await expectNoHorizontalOverflow(page);
});
