import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

const KEY = 'techvisual.progress.v2';

test.describe('My Learning', () => {
  test('empty state, then progress from a solved scenario shows up', async ({ page }) => {
    await page.goto('/my-learning');
    await expect(page.getByTestId('empty-state')).toBeVisible();
    await expectNoA11yViolations(page);
    await expectNoHorizontalOverflow(page);

    await page.evaluate((key) => {
      localStorage.setItem(
        key,
        JSON.stringify({ version: 2, lessons: {}, quizzes: {}, labs: {}, scenarios: { 'disk-full': { solvedAt: '2026-12-06T10:00:00.000Z', hintsUsed: 0, wrongAttempts: 0 } }, checklists: {}, assessments: [], bookmarks: ['scenario:dns-nxdomain'], recent: [], activityDays: ['2026-12-06'], careerPath: 'devops' }),
      );
    }, KEY);
    await page.reload();
    await expect(page.getByTestId('stat-scenarios')).toHaveText('1');
    await expect(page.getByTestId('stat-xp')).toHaveText('80');
    await expect(page.getByTestId('my-path')).toContainText('DevOps');
    await expect(page.getByTestId('bookmarks')).toContainText('New subdomain does not resolve');
    await expect(page.locator('[data-badge="first-incident"]')).toHaveAttribute('data-earned', 'true');
    await expect(page.locator('[data-badge="no-hints"]')).toHaveAttribute('data-earned', 'true');
    await expectNoA11yViolations(page);
  });

  test('export, reset and import round trip', async ({ page }, info) => {
    test.skip(info.project.name.includes('mobile'), 'file download covered on desktop');
    await page.goto('/troubleshooting');
    await page.evaluate(() => localStorage.setItem('techvisual.visitor.v1', 'private-visitor-marker'));
    await page.evaluate((key) => localStorage.setItem(key, JSON.stringify({ version: 2, lessons: {}, quizzes: {}, labs: {}, scenarios: { oomkilled: { solvedAt: '2026-12-06T10:00:00.000Z', hintsUsed: 2, wrongAttempts: 1 } }, checklists: {}, assessments: [], bookmarks: [], recent: [], activityDays: [] })), KEY);
    await page.goto('/my-learning');
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByTestId('export-progress').click()]);
    const file = await download.path();
    const text = readFileSync(file, 'utf8');
    expect(JSON.parse(text).format).toBe('techvisual-progress');
    expect(text).not.toContain('private-visitor-marker');

    await page.getByTestId('reset-progress').click();
    await page.getByTestId('reset-confirm-yes').click();
    await expect(page.getByTestId('data-message')).toContainText('deleted');
    await expect(page.getByTestId('stat-scenarios')).toHaveText('0');
    expect(await page.evaluate((key) => localStorage.getItem(key), KEY)).toBeNull();
    expect(await page.evaluate(() => localStorage.getItem('techvisual.visitor.v1'))).toBeNull();

    await page.getByTestId('import-file').setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{"hello":1}') });
    await expect(page.getByTestId('data-message')).toContainText('not a TechVisual progress export');

    // A file with a missing section is refused, so it cannot silently erase quiz scores (QA TV-021).
    const cut = JSON.parse(readFileSync(file, 'utf8'));
    delete cut.progress.quizzes;
    await page.getByTestId('import-file').setInputFiles({ name: 'cut.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(cut)) });
    await expect(page.getByTestId('data-message')).toContainText('Nothing was changed');
    await expect(page.getByTestId('import-confirm')).toHaveCount(0);

    await page.getByTestId('import-file').setInputFiles(file);
    await expect(page.getByTestId('import-confirm')).toContainText('1 incidents');
    await page.getByTestId('import-replace').click();
    await expect(page.getByTestId('stat-scenarios')).toHaveText('1');
  });
});

test.describe('site pages', () => {
  for (const [path, h1] of [['/about', 'About TechVisual'], ['/privacy', 'Privacy'], ['/sponsors', 'Sponsors']] as const) {
    test(`${path} renders and is accessible`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(h1);
      await expectNoA11yViolations(page);
      await expectNoHorizontalOverflow(page);
    });
  }
  test('privacy link explains visitor estimates and how to opt out', async ({ page }) => {
    await page.goto('/privacy#visitor-count');
    const counter = page.locator('#visitor-count');
    await expect(counter).toBeFocused();
    await expect(counter.getByRole('heading')).toBeInViewport();
    await expect(counter).toContainText('last 30 days');
    await expect(counter).toContainText('last 5 minutes');
    await expect(counter).toContainText('Global Privacy Control or Do Not Track');
    await expect(page.getByTestId('analytics-statement')).toContainText('Cloudflare Web Analytics is off');
  });
  test('sponsors page lists no invented sponsors', async ({ page }) => {
    await page.goto('/sponsors');
    await expect(page.getByTestId('no-sponsors')).toBeVisible();
  });
});
