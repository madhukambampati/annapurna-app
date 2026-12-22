import { expect, test, type Page } from '@playwright/test';
import { CAREER_PATHS } from '../src/data/careers';
import variables from '../content/variables-types-memory/en.json' with { type: 'json' };
import loops from '../content/control-flow-functions/en.json' with { type: 'json' };
import { expectNoA11yViolations, expectNoHorizontalOverflow, lessonUrl } from './helpers';

test('a visitor can try a request, break it, recover, and choose a topic', async ({ page }) => {
  await page.goto('/');
  const demo = page.locator('.network-preview');
  for (const [action, result] of [
    ['Send a request', 'carries your request'],
    ['Return the page', 'sends the page back'],
    ['Stop the server', 'server is offline'],
    ['Restart the server', 'open a website'],
  ] as const) {
    await demo.getByRole('button', { name: action }).click();
    await expect(demo).toContainText(result);
    await expectNoHorizontalOverflow(page);
  }
  await page.getByTestId('cta-learn').click();
  await page.getByTestId('topic-docker').getByRole('link').click();
  const target = page.getByTestId('topic-start').locator('a.btn--primary');
  const url = await target.getAttribute('href');
  await target.click();
  await expect(page.locator('.study-banner')).toContainText('Docker');
  await page.goto('/my-learning');
  await expect(page.getByTestId('continue-learning').getByRole('link')).toHaveAttribute('href', url!);
});

async function completePython(page: Page, first: boolean) {
  const work = page.getByTestId('visual-workshop');
  const click = async (name: string) => work.getByRole('button', { name, exact: true }).click();
  const editor = work.getByLabel('Edit Python code');
  await click('Run next line');
  await click('Continue to Predict');
  await click(first ? '3' : 'Six');
  await click('Continue to Interact');
  await click('Run to the end');
  await click('Continue to Understand');
  await click('Continue to Practise');
  await editor.fill(first ? 'tickets = 4\ntickets = tickets + 1\nprint(tickets)' : 'total = 0\nfor trip in range(4):\n    total = total + 2\nprint(total)');
  await click('Run to the end');
  await click('Continue to Break');
  await click('Load broken code');
  await click('Run to the end');
  await click('Continue to Fix');
  await editor.fill(first ? 'tickets = 2\ntickets = tickets + 1\nprint(tickets)' : 'total = 0\nfor trip in range(3):\n    total = total + 2\nprint(total)');
  await click('Run to the end');
  await click('Continue to Validate');
  await expect(work.locator('[aria-current="step"]')).toBeInViewport({ ratio: 0.8 });
  await click(first ? 'tickets = tickets + 1' : 'Once, after all trips');
  await work.getByRole('link', { name: 'Take the lesson quiz' }).click();
  for (const [i, question] of (first ? variables : loops).quiz.entries()) {
    for (const answer of question.correct) await page.getByTestId(`quiz-q-${i}-opt-${answer}`).check();
  }
  await page.getByTestId('quiz-submit').click();
  const finish = page.getByTestId('study-next');
  await expect(finish).toContainText('AI Engineer');
  await finish.getByRole('link', { name: 'Continue' }).click();
}

test('AI Engineer step one runs from start to saved work and next step without the Back button', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('/');
  await page.getByTestId('cta-paths').click();
  await page.getByRole('button', { name: 'Work with AI' }).click();
  await page.getByTestId('path-ai-engineer').getByRole('link').click();
  await page.getByTestId('path-more').locator('summary').first().click();
  await page.getByRole('button', { name: 'A blank message' }).click();
  await expect(page.getByTestId('workshop-answer')).toContainText('Not quite');
  await expectNoA11yViolations(page);
  await page.getByTestId('start-journey').click();
  await expect(page.getByTestId('path-banner')).toContainText('AI Engineer');
  await completePython(page, true);
  await expect(page).toHaveURL(lessonUrl('control-flow-functions'));
  await completePython(page, false);
  await expect(page).toHaveURL(/ai-engineer#milestone-python$/);
  const exercise = page.getByRole('region', { name: 'Python ticket counter' });
  const input = exercise.getByRole('textbox');
  const code = await input.inputValue();
  for (const n of [5, 0]) {
    await input.fill(code.replace('range(3)', `range(${n})`));
    await exercise.getByRole('button', { name: 'Run Python' }).click();
    await expect(exercise).toContainText('Printed output · ' + n);
  }
  await expect(exercise).toContainText('✓ Five tickets · ✓ Empty queue');
  const download = page.waitForEvent('download');
  await exercise.getByRole('link', { name: 'Save script' }).click();
  expect((await download).suggestedFilename()).toBe('count-tickets.py');
  await page.getByRole('checkbox', { name: 'Mark Step 1 complete' }).check();
  const start = page.getByTestId('start-journey');
  const next = await start.getAttribute('href');
  const pct = await page.getByRole('progressbar', { name: 'Roadmap checklist progress' }).getAttribute('aria-valuenow');
  expect(Number(pct)).toBeGreaterThan(0);
  await start.click();
  await expect(page.getByTestId('path-banner')).toContainText('Step 2 of 12');
  await expect(page.getByTestId('path-banner')).toContainText(`${pct}%`);
  for (const route of ['/', '/my-learning']) {
    await page.goto(route);
    await expect(page.getByTestId('continue-learning').getByRole('link')).toHaveAttribute('href', next!);
    await expect(page.getByTestId('path-ai-engineer').getByRole('progressbar')).toHaveAttribute('aria-valuenow', pct!);
    await expectNoHorizontalOverflow(page);
  }
});

test('badge criteria work with no saved progress in dark mode', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/career-paths/ai-engineer#roadmap-badge');
  const badge = page.locator('#roadmap-badge');
  await expect(badge).toBeInViewport();
  await expect(badge).toContainText('Earn your');
  await expect(badge.locator('ol li')).toHaveCount(6);
  await expect(badge.locator('ol li').first()).toBeVisible();
  await expectNoA11yViolations(page);
});

test('interest filters cover every career once and each starting action leads to its foundations', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('/career-paths');
  const filters = page.getByRole('group', { name: 'Choose an interest' });
  await expect(filters.getByRole('button')).toHaveCount(9);
  const paths: string[] = [];
  for (const choice of (await filters.getByRole('button').all()).slice(1)) {
    await choice.click();
    await expect(choice).toHaveAttribute('aria-pressed', 'true');
    const cards = page.locator('.path-tile a');
    paths.push(...await cards.evaluateAll(links => links.map(a => a.getAttribute('href')!)));
  }
  expect(paths.sort()).toEqual(CAREER_PATHS.map(p => '/career-paths/' + p.id).sort());

  for (const path of paths) {
    await page.goto(path);
    const guide = page.getByTestId('guided-roadmap');
    const more = page.getByTestId('path-more');
    await more.locator('summary').first().click();
    await more.locator('.first-decision button').first().click();
    await expect(more.getByTestId('workshop-answer')).toBeVisible();
    await expectNoHorizontalOverflow(page);
    const first = guide.getByTestId('start-journey');
    const url = await first.getAttribute('href');
    await expect(page.getByTestId('next-resource')).toHaveAttribute('href', url!);
    await first.click();
    await expect(page).toHaveURL(url!);
    if (path === '/career-paths/qa-automation') {
      await expect(page.getByTestId('career-path')).toHaveAttribute('data-path-id', 'qa-engineer');
    } else {
      const role = CAREER_PATHS.find(role => path.endsWith('/' + role.id))!;
      await expect(page.getByTestId('path-banner')).toContainText(role.title);
    }
    await expectNoHorizontalOverflow(page);
  }
});

test('the web request can be inspected by keyboard and respects motion preferences', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const demo = page.getByRole('figure', { name: 'Interactive web request simulation' });
  await demo.getByRole('button', { name: 'Database' }).press('Enter');
  await expect(demo).toContainText('stores course records');
  await demo.getByRole('button', { name: 'Pause motion' }).click();
  await expect(demo.locator('.fibre').first()).toHaveCSS('animation-play-state', 'paused');
  await demo.getByRole('button', { name: 'Resume motion' }).click();
  await expect(demo.locator('.fibre').first()).toHaveCSS('animation-play-state', 'running');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(demo.getByRole('button', { name: 'Pause motion' })).toHaveCount(0);
  await demo.getByRole('button', { name: 'Send a request' }).click();
  await expect(demo.locator('.trip .message')).toHaveCSS('animation-name', 'none');
  await expect(demo).toContainText('carries your request');
  const inlineSearch = page.getByTestId('header-search');
  const wide = await inlineSearch.isVisible();
  await page.keyboard.press('Control+k');
  if (wide) await expect(inlineSearch).toBeFocused();
  else await expect(page).toHaveURL(/\/search$/);
});
