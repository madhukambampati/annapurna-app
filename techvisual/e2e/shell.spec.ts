import { expect, test } from '@playwright/test';
import { CAREER_PATHS, FEATURED_PATH_IDS } from '../src/data/careers';
import { LESSONS } from '../src/lessons/registry';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';
import { lessonUrl } from './urls';

test.describe('home page', () => {
  test('shows focus career paths and featured lessons', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    for (const p of CAREER_PATHS.filter((x) => FEATURED_PATH_IDS.includes(x.id))) await expect(page.locator(`a[href="/career-paths/${p.id}"]`).first()).toBeVisible();
    await expect(page.getByTestId('lesson-list').locator('[data-testid^="lesson-card-"]')).toHaveCount(4);
    await expectNoHorizontalOverflow(page);
  });

  test('theme changes keep the foreground and its surface in sync', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference', colorScheme: 'light' });
    await page.goto('/');
    await expect(page.getByTestId('lesson-list')).toBeVisible();
    for (const theme of ['dark', 'light']) {
      // Inspect transitions in the same frame as the click. An axe scan alone
      // can miss a brief loss of contrast on slower devices.
      const fading = await page.getByTestId('theme-toggle').evaluate(button => {
        if (!(button instanceof HTMLButtonElement)) throw new Error('Expected a theme button');
        button.click();
        return document.getAnimations()
          .filter(a => a instanceof CSSTransition && ['color', 'background-color'].includes(a.transitionProperty))
          .map(a => (a.effect as KeyframeEffect).target?.tagName);
      });
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      expect(fading).toEqual([]);
    }
  });

  test('the brand, roadmap and lesson use the same palette with readable controls in both themes', async ({ page, isMobile }) => {
    const navy = 'rgb(15, 32, 64)';
    const amber = 'rgb(245, 158, 11)';
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#0f2040');
    await expect(page.locator('.site-header')).toHaveCSS('background-color', navy);
    await expect.poll(() => page.locator('.site-header .brand__mark').evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await expect(page.locator('.welcome .btn--primary')).toHaveCSS('color', navy);
    await expect(page.locator('.welcome .btn--primary')).toHaveCSS('background-image', /rgb\(245, 158, 11\)/);
    if (!isMobile) {
      const active = page.locator('.primary-nav a.active');
      await expect(active).toHaveCSS('color', 'rgb(92, 229, 210)');
      expect(await active.evaluate(el => getComputedStyle(el, '::after').backgroundColor)).toBe('rgb(14, 165, 164)');
    }
    await page.goto('/career-paths/ai-engineer');
    const start = page.getByTestId('start-journey');
    await expect(start).toHaveCSS('background-color', amber);
    await expect(start).toHaveCSS('color', navy);
    await start.click();
    const primary = page.getByRole('button', { name: 'New ticket', exact: true });
    await expect(primary).toHaveCSS('background-color', 'rgb(6, 107, 107)');
    await expect(primary).toHaveCSS('color', 'rgb(255, 255, 255)');
    await page.getByTestId('theme-toggle').click();
    await expect(primary).toHaveCSS('background-color', 'rgb(92, 229, 210)');
    await expect(primary).toHaveCSS('color', navy);
    await expectNoHorizontalOverflow(page);
  });

  test('has no accessibility violations (light and dark)', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('lesson-list')).toBeVisible();
    await expectNoA11yViolations(page);
    await page.getByTestId('theme-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', /dark|light/);
    await expectNoA11yViolations(page);
  });
});

for (const route of ['/assessments', '/compare', '/interviews', '/projects', '/workplace']) {
  test(`${route} catalogue cards follow the page heading`, async ({ page }) => {
    await page.goto(route);
    await expect(page.getByRole('heading', { level: 2 }).first()).toBeVisible();
    await expectNoA11yViolations(page);
  });
}

test('theme choice is remembered across reloads', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.getByTestId('theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('old language-prefixed lesson URLs show the lesson', async ({ page }) => {
  // vite preview ignores _redirects, so the app handles legacy paths itself too.
  await page.goto('/en/load-balancing');
  await expect(page).toHaveURL(/\/learn\/system-design\/load-balancing$/);
  await page.goto('/te/rag');
  await expect(page).toHaveURL(/\/learn\/ai\/rag$/);
});

test('site still works when localStorage is blocked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('SecurityError');
      },
    });
  });
  await page.goto('/');
  await expect(page.getByTestId('lesson-list')).toBeVisible();
  await page.goto(lessonUrl('hashing'));
  await expect(page.locator('#experiment')).toBeVisible();
});

test('unknown pages show a not-found page', async ({ page }) => {
  await page.goto('/learn/kubernetes/no-such-lesson');
  await expect(page.getByTestId('not-found')).toBeVisible();
  await page.goto('/xx/whatever');
  await expect(page.getByTestId('not-found')).toBeVisible();
});

test('skip link moves focus to the main content', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard check runs on desktop');
  await page.goto('/');
  const skip = page.getByRole('link', { name: 'Skip to main content' });
  await expect(skip).toBeAttached();
  await page.keyboard.press('Tab');
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});

test('header search finds lessons', async ({ page, isMobile }) => {
  test.skip(isMobile, 'header search field is shown on desktop');
  await page.goto('/');
  await page.getByTestId('header-search').fill('kubernetes');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/search\?q=kubernetes$/);
  await expect(page.getByTestId('search-input')).toHaveValue('kubernetes');
  await expect(page.locator('a[href="/learn/kubernetes/self-healing"]').first()).toBeVisible();
});

// A fresh Playwright context per group bounds Chromium's cache and history
// when checking every lesson in the same worker on small CI runners.
const groupSize = 12;
for (let offset = 0; offset < LESSONS.length; offset += groupSize) {
  const group = LESSONS.slice(offset, offset + groupSize);
  test(`every lesson renders the full structure and stays noindex on the preview (${offset + 1}–${offset + group.length})`, async ({ page }) => {
    test.setTimeout(30_000 + group.length * 2_000);
    for (const l of group) {
      await page.goto(lessonUrl(l.id));
      for (const s of ['objectives', 'problem', 'analogy', 'explanation', 'diagram', 'experiment', 'config', 'mistakes', 'breakIt', 'troubleshooting', 'workplace', 'interview', 'quiz', 'assignment', 'summary', 'references']) {
        await expect(page.locator(`section#${s}`), `${l.id} ${s}`).toBeVisible();
      }
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    }
  });
}

test('lesson quiz grades answers and records the score', async ({ page }) => {
  await page.goto(lessonUrl('api-testing'));
  const quiz = page.getByTestId('quiz');
  await expect(page.getByTestId('quiz-submit')).toBeDisabled();
  const n = await quiz.locator('[data-testid^="quiz-q-"][data-testid$="-opt-0"]').count();
  for (let i = 0; i < n; i++) await page.getByTestId(`quiz-q-${i}-opt-0`).check();
  await page.getByTestId('quiz-submit').click();
  await expect(page.getByTestId('quiz-result')).toHaveAttribute('data-score', /\d+/);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('techvisual.progress.v2') ?? '{}'));
  expect(saved.quizzes?.['lesson-api-testing']).toBeTruthy();
  await page.reload();
  await expect(page.getByTestId('lesson-quiz-history')).toHaveText(`Best score ${saved.quizzes['lesson-api-testing'].best} out of ${n} · 1 attempt`);
});

test('practice criteria save separately and quiz instructions are announced once', async ({ page }) => {
  await page.goto(lessonUrl('stack-and-queue') + '#assignment');
  const assignment = page.getByTestId('lesson-assignment-checklist');
  await assignment.getByRole('checkbox').first().check();
  await page.reload();
  await expect(assignment.getByRole('checkbox').first()).toBeChecked();
  await expect(assignment.getByRole('progressbar')).toHaveAttribute('aria-valuenow', /^[1-9]\d*$/);
  const legends = await page.locator('#quiz legend').allTextContents();
  expect(legends.filter((label) => /select all that apply/i.test(label))).toHaveLength(1);
  expect(legends.join(' ').match(/select all that apply/gi)).toHaveLength(1);
  await expect(page.locator('#config h3:empty')).toHaveCount(0);
});
