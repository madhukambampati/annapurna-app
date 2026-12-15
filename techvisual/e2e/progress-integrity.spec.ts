import { expect, test } from '@playwright/test';
import { emptyProgress, exportProgress } from '../src/platform/progress/model';

const storageKey = 'techvisual.progress.v2';
const backup = (text: string) => ({ name: 'progress.json', mimeType: 'application/json', buffer: Buffer.from(text) });

test('a different subject cannot lose earned credit on submission 101 or on a backup round trip', async ({ page }) => {
  const progress = emptyProgress();
  for (let i = 0; i < 100; i++) {
    const score = i === 0 ? 15 : 0;
    progress.assessments.push({
      id: i ? 'aws' : 'ai-engineering', score, total: 15, at: new Date(Date.UTC(2025, 0, 1, 0, i)).toISOString(),
      byTopic: { [i ? 'cloud' : 'ai']: { correct: score, total: 15 } },
    });
  }
  await page.goto('/my-learning');
  await page.getByTestId('import-file').setInputFiles(backup(exportProgress(progress, new Date())));
  await page.getByTestId('import-replace').click();
  await expect(page.getByTestId('stat-xp')).toHaveText('100');
  await page.goto('/assessments/aws');
  await page.getByTestId('assessment-begin').click();
  for (let i = 0; i < 15; i++) await page.getByTestId('quiz-q-' + i).locator('input').first().check();
  await page.getByTestId('assessment-quiz-submit').click();
  await expect(page.getByTestId('assessment-result')).toBeVisible();
  const state = await page.evaluate(k => JSON.parse(localStorage.getItem(k)!), storageKey);
  expect(state.assessments).toHaveLength(100);
  expect(state.assessmentBests).toEqual([progress.assessments[0]]);
  await page.goto('/assessments/ai-engineering');
  await expect(page.getByTestId('saved-best')).toContainText('15 of 15');
  await page.goto('/assessments');
  await expect(page.getByTestId('assessment-card-ai-engineering')).toContainText('Best 100%');
  await page.goto('/my-learning');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByTestId('export-progress').click()]);
  await page.getByTestId('reset-progress').click();
  await page.getByTestId('reset-confirm-yes').click();
  await page.getByTestId('import-file').setInputFiles(await download.path());
  await page.getByTestId('import-replace').click();
  await page.reload();
  await expect(page.locator('[data-badge="assessment-passed"]')).toHaveAttribute('data-earned', 'true');
  await expect(page.getByTestId('stat-xp')).toHaveText(/^(100|200)$/);
  await page.goto('/assessments/ai-engineering');
  await expect(page.getByTestId('saved-best')).toContainText('15 of 15');
});

test('a damaged assessment in a full backup never opens the replace dialog', async ({ page }) => {
  await page.goto('/my-learning');
  const p = emptyProgress();
  p.assessments.push({ id: 'aws', total: 0, score: 0, byTopic: {}, at: new Date().toISOString() });
  await page.getByTestId('import-file').setInputFiles(backup(exportProgress(p, new Date())));
  await expect(page.getByTestId('data-message')).toContainText('Nothing was changed');
  await expect(page.getByTestId('import-confirm')).toHaveCount(0);
});

test('a blocked restore preserves the workspace and a blocked deletion never claims success', async ({ page }) => {
  const current = { ...emptyProgress(), careerPath: 'devops' };
  await page.goto('/my-learning');
  await page.evaluate(({ key, saved }) => {
    localStorage.setItem(key, saved);
    localStorage.setItem('techvisual.terraform.v1', 'saved-plan');
  }, { key: storageKey, saved: JSON.stringify(current) });
  await page.reload();
  await expect(page.getByTestId('import-file')).toBeAttached();
  await page.evaluate(key => {
    const { setItem, removeItem } = Storage.prototype;
    Storage.prototype.setItem = function (k, value) {
      if (k === key) throw new DOMException('Full', 'QuotaExceededError');
      setItem.call(this, k, value);
    };
    Storage.prototype.removeItem = function (k) {
      if (k === key) throw new DOMException('Blocked', 'SecurityError');
      removeItem.call(this, k);
    };
  }, storageKey);
  const file = backup(exportProgress(emptyProgress(), new Date()));
  await page.getByTestId('import-file').setInputFiles(file);
  await page.getByTestId('import-replace').click();
  await expect(page.getByTestId('data-message')).toContainText('Could not save');
  expect(await page.evaluate(() => localStorage.getItem('techvisual.terraform.v1'))).toBe('saved-plan');
  await page.getByTestId('import-file').setInputFiles(file);
  await expect(page.getByTestId('import-confirm')).toBeVisible();
  await page.getByTestId('reset-progress').click();
  await page.getByTestId('reset-confirm-yes').click();
  await expect(page.getByTestId('data-message')).toContainText('Could not confirm complete deletion');
  await expect(page.getByTestId('import-confirm')).toHaveCount(0);
  await page.reload();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).careerPath, storageKey)).toBe('devops');
});
