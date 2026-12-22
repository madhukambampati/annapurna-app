import { test, expect } from '@playwright/test';
import { STORAGE_KEYS } from '../src/lib/storage';
import { emptyProgress, SECTION_IDS } from '../src/platform/progress/model';
import { requires } from '../src/studio/catalog';
import { tracks } from '../src/studio/paths';
import { foundationLessons } from '../src/studio/paths/plan';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

test('all engineering specializations order their dependencies and resume after a saved lab', async ({ page }) => {
  test.setTimeout(120_000);
  const saved = emptyProgress();
  saved.careerPath = 'qa-engineer';
  saved.bookmarks = ['path:aws'];
  saved.studio = [];
  for (const track of tracks) {
    for (const lesson of foundationLessons(track)) {
      saved.lessons[lesson.id] = { sections: [...SECTION_IDS] };
    }
    const key = 'lab:' + track.modules[0];
    if (!saved.studio.includes(key)) saved.studio.push(key);
  }
  await page.goto('/career-paths');
  await expect(page.locator('.finder-specialties a')).toHaveCount(tracks.length);
  await page.evaluate(({key, value}) => localStorage.setItem(key, value),
    {key: STORAGE_KEYS.progress, value: JSON.stringify(saved)});
  for (const track of tracks) {
    await page.goto('/specializations/' + track.id);
    await expect(page.getByRole('heading', { level: 1, name: track.title, exact: true })).toBeVisible();
    const stages = page.locator('.specialty-stages');
    await expect(stages.locator('a[aria-current="step"]')).toHaveAttribute('href', '/engineering/' + track.modules[0] + '#check');
    await expect(page.locator('.specialty-next .btn')).toHaveAttribute('href', '/engineering/' + track.modules[0] + '#check');
    const links = await stages.locator('a').evaluateAll(rows => rows.map(row => row.getAttribute('href')));
    expect(links).toContain('/engineering/cases/' + track.id);
    expect(links).toContain('/engineering/projects/' + track.id);
    for (const id of track.modules) {
      const route = '/engineering/' + id;
      expect(links).toContain(route);
      expect(links).toContain(route + '#check');
      expect(links).toContain(route + '#explain');
      for (const dependency of requires[id] ?? []) {
        const index = links.indexOf('/engineering/' + dependency);
        expect(index).toBeGreaterThanOrEqual(0);
        expect(index).toBeLessThan(links.indexOf(route));
      }
    }
    await expectNoHorizontalOverflow(page);
  }
  await expectNoA11yViolations(page);
  await page.reload();
  await expect(page.locator('.specialty-next .btn')).toHaveAttribute('href', /#check$/);
  await page.locator('.specialty-next .btn').click();
  await expect(page.locator('#check')).toBeVisible();
  await page.goto('/career-paths/qa-engineer');
  await expect(page.getByTestId('follow-path')).toHaveAttribute('aria-pressed', 'true');
  const persisted = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), STORAGE_KEYS.progress);
  expect(persisted).toMatchObject({
    careerPath: saved.careerPath, bookmarks: saved.bookmarks, studio: saved.studio, lessons: saved.lessons,
  });
});
