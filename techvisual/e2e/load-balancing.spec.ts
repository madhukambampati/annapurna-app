import { expect, test, type Page } from '@playwright/test';
import { lessonUrl } from './urls';
import { PUBLISHED_LANGUAGES } from '../src/i18n/languages';
import en from '../content/load-balancing/en.json' with { type: 'json' };
import te from '../content/load-balancing/te.json' with { type: 'json' };
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

const CONTENT = { en, te } as const;
const SECTIONS = ['analogy', 'explanation', 'diagram', 'experiment', 'breakIt', 'interview'];

const next = (page: Page) => page.getByTestId('ctrl-next').click();
const breakNext = (page: Page) => page.getByTestId('break-next').click();

for (const lang of PUBLISHED_LANGUAGES) {
  const c = CONTENT[lang];

  test.describe(`load balancing lesson (${lang})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(lessonUrl("load-balancing"));
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(c.title);
    });

    test('loads all six sections, last-reviewed date and SEO tags', async ({ page }) => {
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      for (const id of SECTIONS) await expect(page.locator(`section#${id}`)).toBeVisible();
      await expect(page.locator('.last-reviewed')).toHaveAttribute('data-reviewed', c._meta.lastReviewed);
      await expect(page).toHaveTitle(new RegExp(c.title.replace(/[?]/g, '\\?')));
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', c.metaDescription);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index,follow');
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/learn\/system-design\/load-balancing$/);
      await expect(page.locator('.simulation-note')).toHaveCount(3);
    });

    test('animation controls work and the diagram shows failure and recovery', async ({ page }) => {
      await page.getByTestId('view-technical').click();
      const desc = page.getByTestId('step-description');
      await expect(desc).toHaveText(c.strings['step.intro']);
      await next(page);
      await expect(desc).toHaveText(c.strings['step.arrive']);
      await page.getByTestId('ctrl-prev').click();
      await expect(desc).toHaveText(c.strings['step.intro']);
      const s2 = page.locator('[data-node="s2"]');
      for (let i = 0; i < 7; i++) await next(page);
      await expect(desc).toHaveText(c.strings['step.crash']);
      await expect(s2).toHaveAttribute('data-state', 'down');
      for (let i = 0; i < 3; i++) await next(page);
      await expect(desc).toHaveText(c.strings['step.recover']);
      await expect(s2).toHaveAttribute('data-state', 'healthy');
      await page.getByTestId('ctrl-restart').click();
      await expect(desc).toHaveText(c.strings['step.intro']);
      await page.getByTestId('ctrl-play').click();
      await expect(desc).toHaveText(c.strings['step.arrive'], { timeout: 12000 });
      await page.getByTestId('ctrl-play').click();
    });

    test('experiment changes output live', async ({ page }) => {
      const results = page.getByTestId('exp-results').locator('li');
      await expect(results).toHaveCount(3);
      await page.getByTestId('exp-servers').fill('5');
      await expect(results).toHaveCount(5);
      await page.getByTestId('exp-servers').fill('3');
      const status = page.getByTestId('exp-status');
      await expect(status).toHaveAttribute('data-status', 'ok');
      await page.getByTestId('exp-slow').check();
      await expect(status).toHaveAttribute('data-status', 'overloaded');
      await page.getByTestId('lb-algorithm-least-connections').check();
      await expect(status).not.toHaveAttribute('data-status', 'overloaded');
      await page.getByTestId('exp-traffic').fill('400');
      await expect(status).toHaveAttribute('data-status', 'overloaded');
      await expect(status).toHaveText(c.strings['exp.status.overloaded']);
    });

    test('break the system: crash is detected and the server recovers', async ({ page }) => {
      const row = page.getByTestId('break-row-s2');
      const last = page.getByTestId('break-last');
      await page.getByTestId('break-crash-s2').click();
      await expect(row).toHaveAttribute('data-up', 'false');
      await breakNext(page);
      await expect(last).toHaveAttribute('data-failed', '10');
      await expect(row.locator('.num')).toHaveText('0 of 10 sent');
      await breakNext(page);
      await expect(row).toHaveAttribute('data-in-rotation', 'false');
      await expect(row.locator('.num')).toHaveText('0 of 0 sent');
      await expect(last).toHaveAttribute('data-failed', '0');
      await expect(page.getByTestId('break-log').locator('[data-type="removed"]')).toHaveCount(1);
      await page.getByTestId('break-restart-s2').click();
      await breakNext(page);
      await expect(row).toHaveAttribute('data-in-rotation', 'false');
      await breakNext(page);
      await expect(row).toHaveAttribute('data-in-rotation', 'true');
      await expect(page.getByTestId('break-log').locator('[data-type="added"]')).toHaveCount(1);
      await page.getByTestId('break-reset').click();
      await expect(page.getByTestId('break-time')).toContainText('0');
    });

    test('break the system: without health checks errors never stop', async ({ page }) => {
      await page.getByTestId('break-health-checks').uncheck();
      await expect(page.getByTestId('break-no-checks')).toBeVisible();
      await page.getByTestId('break-crash-s1').click();
      for (let i = 0; i < 4; i++) await breakNext(page);
      await expect(page.getByTestId('break-row-s1')).toHaveAttribute('data-in-rotation', 'true');
      await expect(page.getByTestId('break-last')).toHaveAttribute('data-failed', '10');
    });

    test('interview prep has five expandable answers', async ({ page }) => {
      const items = page.getByTestId('interview-item');
      await expect(items).toHaveCount(5);
      const first = items.first();
      await expect(first.locator('.interview__answer')).toBeHidden();
      await page.getByText('Show interview questions', { exact: true }).click();
      await first.locator('summary').click();
      await expect(first.locator('.interview__answer')).toHaveText(c.interview[0]!.answer);
    });

    test('fits the screen and has no accessibility violations', async ({ page }) => {
      await expectNoHorizontalOverflow(page);
      await page.getByTestId('break-crash-s2').click();
      await breakNext(page);
      await page.getByTestId('exp-slow').check();
      await page.getByText('Show interview questions', { exact: true }).click();
      await page.getByTestId('interview-item').first().locator('summary').click();
      await expectNoA11yViolations(page);
      await expectNoHorizontalOverflow(page);
    });
  });
}

test('progress is saved in localStorage', async ({ page }) => {
  await page.goto(lessonUrl('load-balancing'));
  await page.getByTestId('exp-slow').check();
  await page.getByTestId('break-crash-s1').click();
  await page.getByText('Show interview questions', { exact: true }).click();
  await page.getByTestId('interview-item').first().locator('summary').click();
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('techvisual.progress.v2') ?? '{}'));
  await expect
    .poll(async () => (await saved()).lessons?.['load-balancing']?.sections)
    .toEqual(expect.arrayContaining(['experiment', 'breakIt', 'interview']));
  expect((await saved()).recent?.[0]?.key).toBe('lesson:load-balancing');
});

test('the System design topic links to the lesson', async ({ page }) => {
  await page.goto('/learn/system-design');
  await page.locator('[data-testid="lesson-card-load-balancing"] a').first().click();
  await expect(page).toHaveURL(/\/learn\/system-design\/load-balancing$/);
});
