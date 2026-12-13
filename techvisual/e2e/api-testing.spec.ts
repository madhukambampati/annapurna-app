import { expect, test } from '@playwright/test';
import { lessonUrl } from './urls';
import { PUBLISHED_LANGUAGES } from '../src/i18n/languages';
import en from '../content/api-testing/en.json' with { type: 'json' };
import te from '../content/api-testing/te.json' with { type: 'json' };
import { beginner } from '../src/lessons/api-testing/beginner';
import { diagram } from '../src/lessons/api-testing/diagram';
import { standardLessonTests } from './lesson-helpers';

const CONTENT = { en, te } as const;
const ID = 'api-testing';

for (const lang of PUBLISHED_LANGUAGES) {
  standardLessonTests({
    id: ID,
    lang,
    content: CONTENT[lang],
    diagram,
    beginner,
    interact: async (page) => {
      await page.getByTestId('assert-email').click();
      await page.getByTestId('fault-totalBug').click();
    },
  });

  test.describe(`${ID} panels (${lang})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(lessonUrl(ID));
    });

    test('technical diagram: a 201 with a wrong total is caught; a missing token is refused', async ({ page }) => {
      await page.getByTestId('view-technical').click();
      const logic = page.locator('[data-node="logic"]');
      const check = page.locator('[data-node="assert"]');
      const auth = page.locator('[data-node="auth"]');
      for (let i = 0; i < 6; i++) await page.getByTestId('ctrl-next').click();
      await expect(logic).toHaveAttribute('data-state', 'degraded');
      await page.getByTestId('ctrl-next').click();
      await expect(check).toHaveAttribute('data-state', 'down');
      await expect(check.locator('[data-note]')).toHaveText(en.strings['tech.note.fail1']);
      await page.getByTestId('ctrl-next').click();
      await expect(auth).toHaveAttribute('data-state', 'degraded');
      await expect(check).toHaveAttribute('data-state', 'healthy');
      await expect(page.getByTestId('step-moving')).toContainText('401');
    });

    test('request builder sends real requests to the in-browser mock API', async ({ page }) => {
      const out = page.getByTestId('rb-response');
      await page.getByTestId('rb-send').click();
      await expect(out).toHaveAttribute('data-status', '200');
      await expect(page.getByTestId('rb-body-out')).toContainText('"name": "Asha"');
      await page.getByTestId('rb-auth').click();
      await page.getByTestId('rb-send').click();
      await expect(out).toHaveAttribute('data-status', '401');
      await page.getByTestId('rb-auth').click();
      await page.getByTestId('rb-method').selectOption('POST');
      await page.getByTestId('rb-path').fill('/users');
      await page.getByTestId('rb-send').click();
      await expect(out).toHaveAttribute('data-status', '201');
      await page.getByTestId('rb-send').click();
      await expect(out).toHaveAttribute('data-status', '409');
      await expect(out).toContainText('409 Conflict');
      await expect(page.getByTestId('rb-body-out')).toContainText('Email already in use');
      await page.getByTestId('rb-method').selectOption('GET');
      await page.getByTestId('rb-send').click();
      const users = JSON.parse(await page.getByTestId('rb-body-out').innerText()) as { email: string }[];
      expect(users.map(u => u.email)).toEqual(['asha@example.com', 'ravi@example.com']);
      await page.getByTestId('rb-method').selectOption('POST');
      await page.getByTestId('rb-body').fill('{"name": "Ravi"');
      await page.getByTestId('rb-send').click();
      await expect(out).toHaveAttribute('data-status', '400');
      await page.getByTestId('rb-method').selectOption('DELETE');
      await page.getByTestId('rb-path').fill('/users/42');
      await page.getByTestId('rb-send').click();
      await expect(out).toHaveAttribute('data-status', '204');
      await page.getByTestId('rb-method').selectOption('GET');
      await page.getByTestId('rb-send').click();
      await expect(out).toHaveAttribute('data-status', '404');
    });

    test('experiment: more assertions catch more bugs; a strict time limit is a false alarm', async ({ page }) => {
      const summary = page.getByTestId('exp-summary');
      await expect(summary).toHaveAttribute('data-caught', '1');
      for (const a of ['email', 'idType', 'time']) await page.getByTestId(`assert-${a}`).click();
      await expect(summary).toHaveAttribute('data-caught', '4');
      await expect(page.locator('[data-version="correct"]')).toHaveAttribute('data-passes', 'true');
      await page.getByTestId('exp-limit').fill('100');
      await expect(page.locator('[data-version="correct"]')).toHaveAttribute('data-passes', 'false');
      await page.getByTestId('assert-status').click();
      await expect(page.locator('[data-version="serverError"]')).toHaveAttribute('data-passes', 'false');
    });

    test('break: faults fail tests and block the deploy; fixing them unblocks it', async ({ page }) => {
      await page.getByTestId('break-run').click();
      await expect(page.getByTestId('break-gate')).toHaveAttribute('data-allowed', 'true');
      await page.getByTestId('fault-totalBug').click();
      await expect(page.getByTestId('break-stale')).toBeVisible();
      await page.getByTestId('break-run').click();
      await expect(page.getByTestId('break-gate')).toHaveAttribute('data-allowed', 'false');
      await expect(page.locator('[data-test="total"]')).toHaveAttribute('data-passed', 'false');
      await expect(page.locator('[data-test="total"]')).toContainText('500');
      await expect(page.locator('[data-test="health"]')).toHaveAttribute('data-passed', 'true');

      await page.getByTestId('fault-tokenExpired').click();
      await page.getByTestId('break-run').click();
      await expect(page.locator('[data-test="create"]')).toContainText('401');
      await expect(page.locator('[data-test="health"]')).toHaveAttribute('data-passed', 'true');

      await page.getByTestId('break-fix').click();
      await page.getByTestId('break-run').click();
      await expect(page.getByTestId('break-gate')).toHaveAttribute('data-allowed', 'true');
      await expect(page.getByTestId('break-log').locator('[data-type="blocked"]')).toHaveCount(2);
      await expect(page.getByTestId('break-log').locator('[data-type="allowed"]')).toHaveCount(2);
    });
  });
}
