import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow, lessonUrl } from './helpers';

test('a rehearsal links to its own walkthrough and back with keyboard focus', async ({ page }) => {
  await page.goto(lessonUrl('docker-image-vs-container'));
  const assignment = page.locator('#assignment');
  await assignment.getByText('Try a browser rehearsal first', { exact: true }).click();
  const open = assignment.getByRole('link', { name: 'First time here? Open the setup walkthrough' });
  await open.press('Enter');
  await expect(page).toHaveURL(/#setup$/);
  const setup = page.locator('#setup');
  await expect(page.locator('#setup > summary')).toBeFocused();
  await expect(setup.getByRole('link', { name: 'Practise in this browser' })).toHaveAttribute('href', /#experiment$/);
  await expect(assignment.getByRole('link', { name: /Python downloads/ })).toHaveCount(0);
  await setup.getByLabel('Show commands for').selectOption('Windows');
  await expect(setup).toContainText('WSL 2');
  await expect(setup).not.toContainText('kubectl');
  await expectNoHorizontalOverflow(page);
  await setup.getByRole('link', { name: 'Back to the assignment' }).press('Enter');
  await expect(page).toHaveURL(/#assignment$/);
  await expect(page.locator('#assignment > details > summary')).toBeFocused();
  await expect(open).toBeVisible();
});

test('the Kubernetes walkthrough shows the right three official guides for each system', async ({ page }) => {
  await page.goto(lessonUrl('kubernetes-node-failure') + '#setup');
  const setup = page.locator('#setup');
  const select = setup.getByLabel('Show commands for');
  for (const [system, command] of [['macOS', 'brew install kind'], ['Linux', 'uname -m'], ['Windows', 'winget install --id Kubernetes.kind --exact']] as const) {
    await select.selectOption(system);
    await expect(setup).toContainText(command);
    await expect(setup.locator('.example-guide__install a')).toHaveCount(3);
    await expectNoHorizontalOverflow(page);
  }
  await expectNoA11yViolations(page);
});
