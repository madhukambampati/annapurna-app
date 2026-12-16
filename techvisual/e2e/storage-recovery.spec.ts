import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { STORAGE_KEYS } from '../src/lib/storage';
import { emptyProgress } from '../src/platform/progress/model';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

const key = STORAGE_KEYS.progress;
const read = (page: Page) => page.evaluate(k => localStorage.getItem(k), key);

async function seed(page: Page, damaged: string, legacy?: string) {
  await page.goto('/my-learning');
  await expect(page.getByTestId('my-learning')).toBeVisible();
  await page.evaluate(({ keys, damaged, legacy }) => {
    localStorage.setItem(keys.progress, damaged);
    if (legacy) localStorage.setItem(keys.progressV1, legacy);
  }, { keys: STORAGE_KEYS, damaged, legacy });
  await page.reload();
  await expect(page.getByTestId('progress-recovery')).toBeVisible();
}

test('a broken JSON save is reset once and the next bookmark survives reload', async ({ page }) => {
  await seed(page, '{broken');
  const notice = page.getByTestId('progress-recovery');
  await expect(notice).toHaveAttribute('role', 'status');
  await expect(notice).toContainText('empty progress record');
  await expect(notice.getByRole('link')).toHaveAttribute('href', '#data-heading');
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  expect(JSON.parse((await read(page))!)).toEqual(emptyProgress());
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
  await page.goto('/learn/ai/rag');
  await page.getByTestId('bookmark').first().click();
  await page.goto('/my-learning');
  await expect(page.getByTestId('bookmarks')).toBeVisible();
  await expect(notice).toHaveCount(0);
  expect(JSON.parse((await read(page))!).bookmarks).toEqual(['lesson:rag']);
});

test('a damaged section is repaired without losing valid records or showing repeated warnings', async ({ page }) => {
  const intact = { ...emptyProgress(), careerPath: 'devops', bookmarks: ['lesson:rag'] };
  await seed(page, JSON.stringify({ ...intact, quizzes: [], assessments: [{ total: 0 }], bookmarks: [...intact.bookmarks, 'lesson:missing'] }));
  await expect(page.getByTestId('progress-recovery')).toContainText('recovered');
  await expect(page.getByTestId('my-path')).toContainText('DevOps');
  await expect(page.getByTestId('bookmarks')).toBeVisible();
  expect(JSON.parse((await read(page))!)).toEqual(intact);
  await page.reload();
  await expect(page.getByTestId('my-path')).toContainText('DevOps');
  await expect(page.getByTestId('progress-recovery')).toHaveCount(0);
});

test('the pre-repair record downloads verbatim as private text until confirmed deletion', async ({ page }) => {
  const raw = '  { "version": 2, "private": "<b>raw-marker</b> తెలుగు"\r\n';
  const leaks: string[] = [];
  page.on('request', request => {
    if (JSON.stringify([request.url(), request.headers(), request.postData()]).includes('raw-marker')) leaks.push(request.method());
  });
  await seed(page, raw);
  const download = page.getByTestId('download-raw-progress');
  await expect(download).toBeVisible();
  await expect(page.locator('body')).not.toContainText('raw-marker');
  await page.reload();
  await expect(page.getByTestId('progress-recovery')).toHaveCount(0);
  await expect(download).toBeVisible();
  await page.getByTestId('reset-progress').click();
  await page.getByTestId('reset-confirm').getByRole('link', { name: 'download the raw backup' }).click();
  const [file] = await Promise.all([page.waitForEvent('download'), download.click()]);
  expect(file.suggestedFilename()).toBe('techvisual-damaged-progress.txt');
  expect(await readFile(await file.path(), 'utf8')).toBe(raw);
  expect(JSON.parse((await read(page))!)).toEqual(emptyProgress());
  await page.getByTestId('reset-confirm-yes').click();
  await expect(download).toHaveCount(0);
  expect(await page.evaluate(k => localStorage.getItem(k), STORAGE_KEYS.damagedProgress)).toBeNull();
  expect(leaks).toEqual([]);
});

test('an incompatible version falls back to earlier lesson progress', async ({ page }) => {
  const lessons = { rag: { sections: ['analogy', 'diagram'] } };
  const old = JSON.stringify(lessons);
  await seed(page, '{"version":99}', old);
  await expect(page.getByTestId('stat-xp')).toHaveText('20');
  expect(JSON.parse((await read(page))!)).toEqual({ ...emptyProgress(), lessons });
  expect(await page.evaluate(k => localStorage.getItem(k), STORAGE_KEYS.progressV1)).toBe(old);
});

test('a blocked repair keeps the original save and offers an export of usable progress', async ({ page }) => {
  const damaged = '{"version":2,"careerPath":"devops","quizzes":false}';
  await page.addInitScript(({ key, damaged }) => {
    localStorage.setItem(key, damaged);
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, value) {
      if (k === key) throw new DOMException('Full', 'QuotaExceededError');
      write.call(this, k, value);
    };
  }, { key, damaged });
  await page.goto('/my-learning');
  await expect(page.getByTestId('progress-recovery')).toContainText('recovered');
  await expect(page.getByTestId('my-path')).toContainText('DevOps');
  await expect(page.getByTestId('storage-warning').getByRole('button', { name: 'Export a copy' })).toBeVisible();
  expect(await read(page)).toBe(damaged);
});
