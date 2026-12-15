import { expect, test } from '@playwright/test';
import { lessonUrl, expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

test('the glossary precedes the Selenium exercise and its local setup supports both command formats', async ({ page }) => {
  await page.goto(lessonUrl('selenium') + '#setup');
  const words = page.locator('#lesson-words');
  await expect(words.getByText('Assertion', { exact: true })).toBeVisible();
  await expect(words.locator('dd').first()).toBeVisible();
  const guide = page.locator('#setup');
  await expect(guide).toHaveAttribute('open', '');
  await expect(guide.getByRole('link', { name: 'Practise in this browser' })).toHaveAttribute('href', lessonUrl('selenium') + '#experiment');
  await expect(guide.locator('code').first()).toHaveText('python3 -m venv .venv');
  await guide.getByLabel('Show commands for').selectOption('windows');
  await expect(guide.locator('code').first()).toHaveText('py -m venv .venv');
  await expect(guide.locator('code').nth(1)).toHaveText('.venv\\Scripts\\python.exe -m pip install selenium');
  await guide.getByRole('checkbox').first().check();
  await expect(guide.getByRole('checkbox').first()).toBeChecked();
  await guide.getByText('How do I open a terminal in the right folder?').press('Enter');
  await expect(guide).toContainText('tv-practice');
  await expect(guide).toContainText('Confirmed Order 17');
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
  await guide.getByRole('link', { name: 'Explore the full examples' }).click();
  await expect(page.locator('#config > details')).toHaveAttribute('open', '');
  await page.locator('#setup > summary').click();
  await page.locator('#config').getByRole('link', { name: /Open the setup walkthrough/ }).click();
  await expect(guide).toHaveAttribute('open', '');
  await page.reload();
  await expect(guide.getByRole('checkbox').first()).not.toBeChecked();
});

test('a direct guided workshop still explains terms and has a browser-only practice route', async ({ page }) => {
  await page.goto(lessonUrl('spark') + '#guided-practice');
  await expect(page.locator('#lesson-words')).toContainText('Partition');
  await page.locator('#setup > summary').press('Enter');
  await expect(page.locator('#setup')).toContainText('A 7 and B 2');
  await page.locator('#setup').getByRole('link', { name: 'Practise in this browser' }).click();
  await expect(page.locator('#experiment')).toBeInViewport();
  await expectNoHorizontalOverflow(page);
});

test('Help reports an empty model cache without a download', async ({ page }) => {
  await page.goto('/help');
  await page.getByRole('button', { name: 'Remove downloaded model' }).click();
  await expect(page.getByTestId('tutor-status')).toContainText('No saved model files');
});

test('lessons and projects offer browser practice before optional local tools', async ({ page }) => {
  for (const [url, command, destination] of [
    [lessonUrl('git-pull-requests'), 'git diff main...review', lessonUrl('git-pull-requests') + '#experiment'],
    [lessonUrl('variables-types-memory'), 'python3 demo.py', lessonUrl('variables-types-memory') + '#experiment'],
    [lessonUrl('docker-image-vs-container'), 'docker run --rm', lessonUrl('docker-image-vs-container') + '#experiment'],
    [lessonUrl('pods-deployments'), 'kind create cluster', lessonUrl('pods-deployments') + '#experiment'],
    ['/projects/ticket-priority', 'python3 ticket-priority.py', '/labs/structure-workbench'],
  ] as const) {
    await page.goto(url);
    const guide = page.locator('#setup');
    await guide.locator('summary').first().click();
    await expect(guide.getByText('You can finish without installing anything.')).toBeVisible();
    await expect(guide).toContainText(command);
    await expectNoHorizontalOverflow(page);
    await guide.getByRole('link', { name: 'Practise in this browser' }).click();
    await expect(page).toHaveURL(destination);
  }
});
