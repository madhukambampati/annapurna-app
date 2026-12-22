import { expect, test } from '@playwright/test';
import { lessonUrl } from './urls';

for (const [path, task, first, question] of [
  ['ai-engineer', 'Does the name change', 'variables-types-memory', 'What is a variable?'],
  ['frontend', 'Which one sends the page', 'open-a-website', 'How does a browser find a website?'],
  ['devops', 'two folders contain a file', 'linux-filesystem-paths', 'What is a file path in Linux?'],
  ['security', 'Which one should check access', 'open-a-website', 'How does a browser find a website?'],
] as const) {
  test(path + ' starts with a concrete task and its first foundation', async ({ page }) => {
    await page.goto('/career-paths/' + path);
    const step = page.locator('[data-step][data-state="current"]');
    await expect(step.getByText(task, { exact: false })).toBeVisible();
    if (path === 'devops') {
      await expect(page.locator('[data-step="shell-git-3"]').getByTestId('path-coding')).toContainText('after Linux and Git');
    }
    const start = page.getByTestId('start-journey');
    const url = lessonUrl(first);
    await expect(step.locator('.study-link:visible').first()).toHaveAttribute('href', url);
    await expect(start).toHaveAttribute('href', url);
    await start.click();
    await expect(page).toHaveURL(url);
    await expect(page.locator('#intro-question')).toHaveText(question);
  });
}
