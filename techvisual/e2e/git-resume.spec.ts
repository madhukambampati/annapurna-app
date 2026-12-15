import { expect, test, type Page } from '@playwright/test';
import { STORAGE_KEYS } from '../src/lib/storage';

async function run(page: Page, ...commands: string[]) {
  const input = page.getByTestId('terminal-input');
  for (const line of commands) {
    await input.fill(line);
    await input.press('Enter');
  }
}

const readSnapshot = (page: Page) => page.evaluate(key => localStorage.getItem(key), STORAGE_KEYS.git);

test('Git resumes an actual branch, staged changes, merge conflict and completed work', async ({ page }) => {
  await page.goto('/labs/git');
  await run(page, 'git status', 'git log --oneline --all --graph', 'git switch -c docs/my-sprint',
    'append README.md "Only on my device"', 'git add README.md');
  await page.reload();
  await expect(page.getByTestId('git-head')).toHaveText('On branch docs/my-sprint');
  await expect(page.getByTestId('terminal-output')).toContainText('Only on my device');
  const input = page.getByTestId('terminal-input');
  await input.press('ArrowUp');
  await expect(input).toHaveValue('git add README.md');
  await run(page, 'git commit -m "Add a private example"');
  await expect(page.locator('[data-task="branch"]')).toHaveAttribute('data-done', 'true');
  const refs = await page.getByTestId('git-status').textContent();
  await page.reload();
  expect(await page.getByTestId('git-status').textContent()).toBe(refs);
  await run(page, 'git log --oneline');
  await expect(page.getByTestId('terminal-output')).toContainText('HEAD -> docs/my-sprint) Add a private example');
  await run(page, 'git switch main', 'git merge feature/discount');
  await page.reload();
  await expect(page.getByTestId('git-head')).toContainText('Merging feature/discount: 1 conflict');
  await run(page, 'edit price.py', 'git add price.py');
  await page.reload();
  await expect(page.getByTestId('git-head')).toContainText('ready to commit');
  await run(page, 'git commit -m "Include discount and tax"', 'git revert e4d2a91', 'git push');
  await expect(page.locator('[data-task][data-done=true]')).toHaveCount(4);
  await page.reload();
  await expect(page.getByTestId('git-status')).toContainText('docs/my-sprint');
  await expect(page.getByTestId('git-status')).toContainText('bad commit reverted and pushed');
  await expect(page.getByTestId('prior-task-credit')).toHaveCount(0);
  const progress = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEYS.progress);
  expect(progress).not.toMatch(/my-sprint|private example|Only on my device/);
});

test('Git reset clears the workspace, labels retained credit and separates starting over', async ({ page }) => {
  await page.goto('/labs/git');
  await run(page, 'git status', 'git log --all', 'git switch -c docs/next');
  await expect(page.locator('[data-task="explore"]')).toHaveAttribute('data-done', 'true');
  await page.getByTestId('terminal-input').fill('unsent text');
  await page.getByTestId('sim-reset').click();
  await expect(page.getByTestId('terminal-input')).toHaveValue('');
  expect(await readSnapshot(page)).toBeNull();
  await page.reload();
  await expect(page.getByTestId('prior-task-credit')).toContainText('earlier attempt');
  await expect(page.getByTestId('git-status')).not.toContainText('docs/next');
  await expect(page.getByTestId('terminal-output')).not.toContainText('git log --all');
  await run(page, 'git switch -c docs/retry');
  await page.getByTestId('lab-start-over').click();
  await page.getByTestId('lab-start-over-confirm').click();
  expect(await readSnapshot(page)).toBeNull();
  await page.reload();
  await expect(page.getByTestId('git-head')).toHaveText('On branch main');
  await expect(page.locator('[data-task][data-done=true]')).toHaveCount(0);
  await expect(page.getByTestId('prior-task-credit')).toHaveCount(0);
});

test('Git never replaces malformed local data just by opening the lab', async ({ page }) => {
  await page.goto('/labs/git');
  await page.getByTestId('git-head').waitFor();
  await page.evaluate(key => localStorage.setItem(key, '{invalid'), STORAGE_KEYS.git);
  await page.reload();
  await expect(page.getByText(/saved simulation could not be read/)).toBeVisible();
  expect(await readSnapshot(page)).toBe('{invalid');
  await run(page, 'git status');
  await expect(page.getByTestId('terminal-output')).toContainText('working tree clean');
  expect(await readSnapshot(page)).not.toBe('{invalid');
});
