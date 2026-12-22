import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

const path = '/career-paths/inference-engineering';

test('find the specialization from AI and ML and follow its saved roadmap', async ({ page }) => {
  await page.goto('/career-paths/ml-engineer');
  await expect(page.getByTestId('guided-roadmap').getByRole('link', { name: 'Specialise in Inference Engineering' })).toHaveAttribute('href', path);

  await page.goto('/career-paths/ai-engineer');
  await page.getByTestId('guided-roadmap').getByRole('link', { name: 'Specialise in Inference Engineering' }).click();
  await expect(page).toHaveURL(path);
  await expect(page.getByRole('heading', { name: 'Inference Engineering', exact: true })).toBeVisible();
  const guide = page.getByTestId('guided-roadmap');
  await guide.locator('#milestone-serve-2 summary').click();
  await expect(guide.getByRole('link', { name: 'LLM inference serving and GPU capacity', exact: true })).toBeVisible();
  await guide.locator('#milestone-serve-3 summary').click();
  await guide.getByRole('checkbox', { name: 'Mark Steps 1–3 complete' }).check();
  await expect(guide.getByText('3 of 7 steps complete')).toBeVisible();
  await page.reload();
  await expect(guide.getByText('3 of 7 steps complete')).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
});

test('benchmark, recover, inspect overload and save the four lab tasks', async ({ page }) => {
  await page.goto('/labs/inference-serving');
  const input = page.getByTestId('terminal-input');
  const output = page.getByTestId('terminal-output');
  async function run(line: string) {
    await input.fill(line);
    await input.press('Enter');
  }

  await run('benchmark steady');
  await expect(page.getByTestId('inference-results')).toContainText('12 of 12');
  await run('set scheduler continuous');
  await run('benchmark steady');
  await expect(output).toContainText('Serial baseline');
  await run('set vram 16');
  await run('benchmark steady');
  await expect(output).toContainText('Model did not fit');
  await run('set weights int8');
  await run('benchmark steady');
  await run('set prompt 8192');
  await run('benchmark burst');
  await expect(page.locator('[data-task="overload"]')).toHaveAttribute('data-done', 'false');
  await run('show requests');
  await expect(output).toContainText('queue-full');
  await expect(page.locator('[data-task][data-done="true"]')).toHaveCount(4);
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
  await page.reload();
  await expect(page.locator('[data-task][data-done="true"]')).toHaveCount(4);
});

test('the portfolio starter, interview guide and serving assessment work', async ({ page }) => {
  await page.goto('/projects/inference-serving-benchmark');
  const link = page.getByRole('link', { name: 'Download the optional localhost Python benchmark' });
  await expect(link).toBeVisible();
  const starter = await page.request.get((await link.getAttribute('href'))!);
  expect(starter.ok()).toBe(true);
  expect(await starter.text()).toContain('http://127.0.0.1:11434/api/generate');
  await expect(page.getByTestId('project-steps').getByRole('checkbox')).toHaveCount(5);
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);

  await page.goto('/interviews/inference-engineering');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Inference Engineering');
  await page.goto('/assessments/inference-engineering');
  await page.getByTestId('assessment-begin').click();
  await expect(page.getByTestId('assessment-quiz').getByRole('group')).toHaveCount(8);
});
