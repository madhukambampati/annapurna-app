import { expect, test, type Page } from '@playwright/test';
import { COMMAND_LABS } from '../src/data/commandLabs';
import { plan as linux } from '../src/sims/linux/commandPlan';
import { plan as git } from '../src/sims/git/commandPlan';
import { plan as docker } from '../src/sims/docker/commandPlan';
import { plan as k8s } from '../src/sims/kubernetes/commandPlan';
import { plan as sql } from '../src/sims/database/commandPlan';
import { expectNoA11yViolations, expectNoHorizontalOverflow, lessonUrl } from './helpers';

const examples = { 'linux-server': linux, git, docker, 'kubernetes-cluster': k8s, database: sql };
const completions = {
  'linux-server': ['jour', 'journalctl'],
  git: ['git st', 'git status'],
  docker: ['docker ru', 'docker run'],
  'kubernetes-cluster': ['kubectl sc', 'kubectl scale'],
  database: ['sel', 'SELECT'],
} as const;
const terminal = (page: Page) => page.getByTestId('practice-terminal-input');
const progress = (page: Page) => page.getByTestId('practice-progress');
const mode = (page: Page, name: string) => page.getByRole('navigation', { name: 'Lab mode' }).getByRole('link', { name });
const saved = (page: Page, id: string) => page.evaluate(key => JSON.parse(localStorage.getItem('techvisual.progress.v2')!).labs[key], id);

async function submit(page: Page, command: string, click = false) {
  const input = terminal(page);
  await input.fill(command);
  if (click) await page.getByTestId('practice-terminal-run').click();
  else await input.press('Enter');
}

async function checkCompletion(page: Page, [prefix, expected]: readonly [string, string]) {
  const input = terminal(page);
  await input.fill(prefix);
  await input.press('End');
  await input.press('Tab');
  await expect(input).toBeFocused();
  await expect(input).toHaveValue(expected);
  await page.keyboard.press('Tab');
  await expect(page.getByTestId('practice-terminal-run')).toBeFocused();
  await expect(page.getByTestId('practice-terminal-output')).toBeEmpty();
  await expect(progress(page)).toHaveText(/^0 of /);
}

test('labs index makes command practice discoverable without hiding the rest', async ({ page }) => {
  await page.goto('/labs');
  const filter = page.getByRole('checkbox', { name: /guided command/ });
  await filter.check();
  await expect(page.getByTestId('lab-list').getByRole('link')).toHaveCount(5);
  await filter.uncheck();
  await expect(page.getByTestId('lab-list').getByRole('link')).toHaveCount(46);
  await page.getByRole('link', { name: 'Watch the repair' }).click();
  await expect(page.getByRole('heading', { name: linux.guided.title })).toBeVisible();
});

for (const id of COMMAND_LABS) {
  const plan = examples[id];
  test('command rehearsal and independent challenge · ' + id, async ({ page }) => {
    test.setTimeout(90_000);
    const external: string[] = [];
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('request', request => {
      if (!request.url().startsWith('http://localhost:4173/') || request.method() !== 'GET' || request.url().includes('sample_private')) external.push(request.url());
    });
    await page.goto('/labs/' + id + '#watch');
    const next = page.getByRole('button', { name: 'Next step', exact: true });
    await expect(next).toBeVisible();
    await expect(progress(page)).toHaveText('0 of ' + plan.guided.steps.length);
    await page.getByRole('button', { name: 'Play', exact: true }).click();
    await page.getByRole('button', { name: 'Pause', exact: true }).click();
    await expect(progress(page)).toHaveText('1 of ' + plan.guided.steps.length);
    await page.getByRole('button', { name: 'Previous', exact: true }).click();
    for (const step of plan.guided.steps) {
      await next.click();
      await expect(page.getByTestId('practice-feedback')).toContainText(step.effect);
    }
    await expectNoHorizontalOverflow(page);
    expect(await saved(page, id)).toBeUndefined();
    await page.getByRole('link', { name: 'Type it yourself' }).click();
    await expect(terminal(page)).toBeVisible();
    await checkCompletion(page, completions[id]);
    await submit(page, '   ');
    await expect(page.getByTestId('practice-terminal-feedback')).toContainText('Type a command');
    await submit(page, 'sample_private | bad');
    await expect(page.getByTestId('practice-feedback')).toHaveAttribute('data-kind', 'error');
    await expect(progress(page)).toHaveText('0 of ' + plan.guided.steps.length);
    await terminal(page).press('ArrowUp');
    await expect(terminal(page)).toHaveValue('sample_private | bad');
    await page.getByRole('button', { name: 'Undo last command' }).click();
    await expect(terminal(page)).toHaveValue('');
    for (const [index, step] of plan.guided.steps.entries()) {
      await expect(page.getByTestId('practice-example')).toHaveText(step.example);
      await submit(page, step.example, index % 2 === 0);
      await expect(progress(page)).toHaveText((index + 1) + ' of ' + plan.guided.steps.length);
      await expectNoHorizontalOverflow(page);
    }
    await expect(page.getByRole('heading', { name: 'Guided practice complete' })).toBeVisible();
    expect(await saved(page, id)).toEqual({ tasks: [], practice: ['guided'] });
    await page.getByRole('link', { name: 'Try the challenge' }).click();
    await expect(terminal(page)).toBeVisible();
    await expect(page.getByTestId('practice-example')).toHaveCount(0);
    await expect(page.locator('.terminal__suggest:visible, .hints:visible')).toHaveCount(0);
    await expect(page.getByTestId('practice-terminal-output')).toBeEmpty();
    await checkCompletion(page, completions[id]);
    for (const [index, step] of plan.challenge.steps.entries()) {
      await expect(page.locator('#practice-goal')).not.toContainText(step.example);
      await submit(page, step.example);
      await expect(progress(page)).toHaveText((index + 1) + ' of ' + plan.challenge.steps.length);
      await expectNoHorizontalOverflow(page);
    }
    await expect(page.getByRole('heading', { name: 'Challenge complete' })).toBeVisible();
    await page.getByRole('link', { name: 'Open the full lab' }).click();
    await expect(page.getByTestId('terminal-input')).toBeVisible();
    await expect(page.locator('[data-task][data-done=true]')).toHaveCount(0);
    await page.reload();
    await expect(mode(page, 'Challenge')).toContainText('✓');
    expect(await saved(page, id)).toEqual({ tasks: [], practice: ['guided', 'challenge'] });
    expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('sample_private');
    expect(errors).toEqual([]);
    expect(external).toEqual([]);
    expect(await page.context().cookies()).toEqual([]);
  });
}

test('full Git state and pending guided work stay separate, including after restart', async ({ page }) => {
  await page.goto('/labs/git');
  const existing = page.getByTestId('terminal-input');
  await existing.fill('git switch -c local-notes');
  await existing.press('Enter');
  await mode(page, 'Guided practice').click();
  await submit(page, 'git checkout -b docs/tests');
  await expect(progress(page)).toHaveText('1 of 5');
  await mode(page, 'Challenge').click();
  await expect(progress(page)).toHaveText('0 of 5');
  await mode(page, 'Guided practice').click();
  await expect(progress(page)).toHaveText('1 of 5');
  await page.getByRole('button', { name: 'Restart exercise' }).click();
  await expect(progress(page)).toHaveText('0 of 5');
  await mode(page, 'Full lab').click();
  await expect(page.getByTestId('git-head')).toContainText('local-notes');
  await page.reload();
  await expect(page.getByTestId('git-head')).toContainText('local-notes');
});

test('guided practice is accessible and remains usable in a narrow viewport and dark mode', async ({ page }) => {
  test.setTimeout(90_000);
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
  await page.setViewportSize({ width: 320, height: 780 });
  for (const id of COMMAND_LABS) {
    await page.goto('/labs/' + id + '#guided');
    await expect(page.getByRole('textbox', { name: 'Type your command' })).toBeVisible();
    await submit(page, examples[id].guided.steps[0]!.example);
    await expectNoHorizontalOverflow(page);
    await expectNoA11yViolations(page);
  }
});

test('lesson link, mobile correction, dashboard and confirmed reset use the right exercise', async ({ page }) => {
  test.setTimeout(65_000);
  await page.goto(lessonUrl('docker-image-vs-container'));
  await page.getByRole('link', { name: /Type commands · Publish a Docker port/ }).click();
  await expect(page).toHaveURL(/\/labs\/docker#guided$/);
  await submit(page, 'docker ps');
  await expect(page.getByTestId('practice-feedback')).toContainText('This lists containers');
  await page.getByRole('button', { name: 'Edit last command' }).click();
  await expect(terminal(page)).toHaveValue('docker ps');
  await expect(terminal(page)).toBeFocused();
  await submit(page, 'docker images');
  await submit(page, 'docker run -d --name web -p 80:8080 shop-web:1.0');
  await expect(page.getByTestId('practice-feedback')).toContainText('8080 inside');
  await page.getByRole('button', { name: 'Undo last command' }).click();
  for (const step of docker.guided.steps.slice(1)) await submit(page, step.example);
  await expect(mode(page, 'Guided practice')).toContainText('✓');
  await page.goto('/my-learning');
  await expect(page.getByTestId('stat-xp')).toHaveText('0');
  const panel = page.getByRole('region', { name: 'Command practice' });
  await expect(panel).toContainText('Guided practice complete');
  await panel.getByRole('link', { name: 'Try the challenge' }).click();
  await expect(page).toHaveURL(/\/labs\/docker#challenge$/);
  await submit(page, docker.challenge.steps[0]!.example);
  await mode(page, 'Full lab').click();
  await page.getByTestId('sim-reset').click();
  await expect(mode(page, 'Guided practice')).toContainText('✓');
  await page.getByTestId('lab-start-over').click();
  await page.getByTestId('lab-start-over-confirm').click();
  await expect(mode(page, 'Guided practice')).not.toContainText('✓');
  await mode(page, 'Challenge').click();
  await expect(progress(page)).toHaveText('0 of 4');
  expect(await saved(page, 'docker')).toBeUndefined();
});

test('command practice still works when browser persistence is blocked', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
    get() { throw new Error('Storage blocked for this check'); },
  }));
  await page.goto('/labs/database#challenge');
  for (const step of sql.challenge.steps) await submit(page, step.example);
  await expect(page.getByRole('heading', { name: 'Challenge complete' })).toBeVisible();
  await expect(page.getByTestId('storage-warning')).toBeVisible();
  await expectNoHorizontalOverflow(page);
});
