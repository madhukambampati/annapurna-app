import { expect, test, type Page } from '@playwright/test';
import { emptyProgress, markSection, passWorkshop } from '../src/platform/progress/model';
import { findLabEntry } from '../src/data/labIndex';
import { STORAGE_KEYS } from '../src/lib/storage';
import { pageTitle, SITE_NAME } from '../src/seo/meta';
import { lessonUrl } from './urls';

const lesson = 'test-design-techniques';
const lab = findLabEntry('map-refunds')!;
const labModule = /\/(?:assets\/LabPage-[^/]+\.js|src\/pages\/labs\/LabPage\.tsx)(?:\?.*)?$/;

async function openCompletedLesson(page: Page) {
  const at = new Date('2026-01-01');
  const progress = markSection(passWorkshop(emptyProgress(), lesson, at), lesson, 'quiz', at);
  progress.careerPath = 'qa-automation';
  await page.addInitScript(({ key, saved }) => localStorage.setItem(key, saved),
    { key: STORAGE_KEYS.progress, saved: JSON.stringify(progress) });
  await page.goto(lessonUrl(lesson) + '#quiz');
  const link = page.getByTestId('study-next').getByRole('link', { name: 'Continue' });
  await expect(link).toHaveAttribute('href', lab.url);
  return link;
}

test('Continue leaves the lesson immediately, even when the lab download is delayed', async ({ page }) => {
  const documents: string[] = [];
  page.on('request', request => {
    if (request.isNavigationRequest() && request.frame() === page.mainFrame()) documents.push(request.url());
  });
  const link = await openCompletedLesson(page);
  const lessonTitle = await page.title();
  const labTitle = pageTitle(lab.title, SITE_NAME);
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  await page.route(labModule, async route => {
    await pending;
    await route.continue();
  });
  try {
    await link.click();
    await expect(page).toHaveURL(new RegExp(lab.url + '$'));
    await expect(page.locator('#main > .loading')).toHaveRole('status');
    await expect(page.locator('[data-lesson-id]')).toHaveCount(0);
    await expect(page).not.toHaveTitle(lessonTitle);
  } finally {
    release();
  }
  const labPage = page.getByTestId('lab-page');
  await expect(labPage).toHaveAttribute('data-lab', lab.id);
  await expect(labPage.getByRole('heading', { level: 1 })).toHaveText(lab.title);
  await expect(page).toHaveTitle(labTitle);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', labTitle);
  await expect(page.getByTestId('lab-tasks')).toBeVisible();
  await page.goBack();
  await expect(link).toBeVisible();
  await expect(page).toHaveTitle(lessonTitle);
  await expect(labPage).toHaveCount(0);
  await page.goForward();
  await expect(labPage).toHaveAttribute('data-lab', lab.id);
  await expect(page).toHaveTitle(labTitle);
  expect(documents).toHaveLength(1);
});

test('a failed lab download reports an error and Back still restores the lesson', async ({ page }) => {
  const link = await openCompletedLesson(page);
  const lessonTitle = await page.title();
  await page.route(labModule, route => route.abort());
  await link.click();
  await expect(page.getByTestId('load-error')).toBeVisible();
  await expect(page.getByTestId('load-retry')).toBeEnabled();
  await expect(page.locator('[data-lesson-id]')).toHaveCount(0);
  await expect(page).toHaveTitle(/This page could not load/);
  await page.goBack();
  await expect(link).toBeVisible();
  await expect(page).toHaveTitle(lessonTitle);
});
