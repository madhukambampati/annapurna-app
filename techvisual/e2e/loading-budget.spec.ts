import { expect, test } from '@playwright/test';
import { lessonUrl } from './urls';

test('assessment introductions and scoring do not fetch every individual lesson', async ({ page }) => {
  const files = new Set<string>();
  page.on('request', request => files.add(new URL(request.url()).pathname));
  await page.goto('/assessments');
  await expect(page.getByTestId('assessment-list')).toBeVisible();
  await page.goto('/assessments/qa-engineer');
  await expect(page.getByTestId('assessment-begin')).toBeVisible();
  expect([...files].filter(path => path.includes('AssessmentAttempt-'))).toEqual([]);
  expect(files.size).toBeLessThan(45);
  await page.getByTestId('assessment-begin').click();
  await expect(page.getByTestId('assessment-quiz').getByRole('group')).toHaveCount(15);
  expect([...files].filter(path => /\/en-[\w-]+\.js$/.test(path))).toEqual([]);
  expect(files.size).toBeLessThan(55);
});

test('the Python workshop loads without unrelated simulations or the closed rehearsal', async ({ page }) => {
  const files: string[] = [];
  page.on('request', request => files.push(new URL(request.url()).pathname));
  await page.goto(lessonUrl('variables-types-memory'));
  await expect(page.getByTestId('visual-workshop')).toBeVisible();
  expect(files.filter(path => /\/(AssignmentBench|mockApi|serving)-/.test(path))).toEqual([]);
  expect(files.filter(path => /\/sim-/.test(path)).length).toBeLessThanOrEqual(1);
  await page.getByText('Try a browser rehearsal first').click();
  await expect(page.getByRole('form', { name: 'Assignment experiment' })).toBeVisible();
});
