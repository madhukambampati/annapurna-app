import { expect, test, type Page } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

const run = async (page: Page, line: string) => {
  await page.getByTestId('terminal-input').fill(line);
  await page.getByTestId('terminal-input').press('Enter');
};

test('long hints wrap inside lab cards on narrow phones', async ({ page }) => {
  for (const id of ['networking', 'api-testing', 'web-security', 'docker']) {
    await page.goto('/labs/' + id);
    await expect(page.getByTestId('lab-tasks')).toBeVisible();
    const reveal = page.locator('.hints button');
    while (await reveal.count()) await reveal.first().click();
    await expect(page.locator('.hint').first()).toBeVisible();
    for (const width of [320, 375]) {
      await page.setViewportSize({ width, height: 740 });
      await expectNoHorizontalOverflow(page);
      expect(await page.locator('.hint').evaluateAll(hints => hints.every(h => h.scrollWidth <= h.clientWidth))).toBe(true);
    }
  }
});

test.describe('Kubernetes cluster lab', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/labs/kubernetes-cluster');
    await expect(page.getByTestId('k8s-lab')).toBeVisible();
    await page.getByTestId('sim-auto').click(); // pause the clock so the test is deterministic
    await expect(page.getByTestId('sim-auto')).toHaveAttribute('aria-pressed', 'false');
  });

  test('rejected kubectl commands cannot persist task credit', async ({ page }) => {
    await run(page, 'kubectl get pods --wrong');
    await run(page, 'kubectl get nodes --wrong');
    await expect(page.getByTestId('terminal-output')).toContainText('unknown flag');
    const explore = page.locator('[data-task="explore"]');
    await expect(explore).toHaveAttribute('data-done', 'false');
    await page.reload();
    await expect(explore).toHaveAttribute('data-done', 'false');
    await run(page, 'kubectl get pods missing');
    await run(page, 'kubectl get nodes -n other');
    await expect(page.getByTestId('terminal-output')).toContainText('NotFound');
    await expect(page.getByTestId('terminal-output')).toContainText('worker-1');
    await expect(explore).toHaveAttribute('data-done', 'false');
    await run(page, 'kubectl get pods -o wide');
    await expect(explore).toHaveAttribute('data-done', 'true');
  });

  test('kubectl output reflects the simulation and tasks complete', async ({ page }) => {
    await run(page, 'kubectl get pods -o wide');
    await expect(page.getByTestId('terminal-output')).toContainText('READY   STATUS');
    await run(page, 'kubectl get nodes');
    await expect(page.locator('[data-task="explore"]')).toHaveAttribute('data-done', 'true');

    await run(page, 'kubectl scale deployment web --replicas=5');
    await run(page, 'sleep 20');
    await expect(page.locator('[data-phase="Running"]')).toHaveCount(5);
    await expect(page.locator('[data-task="scale"]')).toHaveAttribute('data-done', 'true');
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('techvisual.progress.v2') ?? '{}'));
    expect(saved.labs['kubernetes-cluster'].tasks).toEqual(expect.arrayContaining(['explore', 'scale']));
  });

  test('a failed node goes NotReady and its pods move after eviction', async ({ page }) => {
    await page.getByTestId('fail-worker-2').click();
    await expect(page.locator('[data-node="worker-2"]')).toHaveAttribute('data-ready', 'false');
    await run(page, 'sleep 60');
    await expect(page.locator('[data-node="worker-2"] [data-pod]')).toHaveCount(0);
    await expect(page.locator('[data-phase="Running"]')).toHaveCount(3);
    await expect(page.locator('[data-task="node-failure"]')).toHaveAttribute('data-done', 'true');
  });

  test('drain credit requires recovery on other workers before reopening the node', async ({ page }) => {
    const task = page.locator('[data-task="drain"]');
    const advice = page.getByTestId('drain-advice');
    await run(page, 'kubectl scale deployment web --replicas=5');
    await run(page, 'sleep 20');
    await page.getByTestId('fail-worker-2').click();
    await run(page, 'sleep 60');
    await run(page, 'kubectl drain worker-1 --ignore-daemonsets');
    await run(page, 'sleep 30');
    await expect(advice).toContainText('4 of 5');
    await expect(advice).toContainText('Recover worker-2');
    await run(page, 'kubectl uncordon worker-1');
    await run(page, 'sleep 30');
    await expect(page.locator('[data-phase="Running"]')).toHaveCount(5);
    await expect(task).toHaveAttribute('data-done', 'false');
    await page.getByTestId('recover-worker-2').click();
    await run(page, 'kubectl drain worker-1 --ignore-daemonsets');
    await run(page, 'sleep 30');
    await expect(advice).toContainText('running elsewhere');
    await run(page, 'kubectl uncordon worker-1');
    await expect(task).toHaveAttribute('data-done', 'true');
    await page.reload();
    await expect(task).toHaveAttribute('data-done', 'true');
  });

  test('a bad image stalls the rollout and undo recovers', async ({ page }) => {
    await run(page, 'kubectl set image deployment/web web=shop/web:1.6.0');
    await run(page, 'sleep 30');
    await expect(page.locator('[data-phase="ImagePullBackOff"]')).toHaveCount(1);
    await run(page, 'kubectl rollout undo deployment/web');
    await run(page, 'sleep 30');
    await expect(page.locator('[data-phase="ImagePullBackOff"]')).toHaveCount(0);
    await expect(page.locator('[data-task="bad-rollout"]')).toHaveAttribute('data-done', 'true');
  });

  test('unsupported shell input is refused, history works, layout and accessibility pass', async ({ page }) => {
    await run(page, 'rm -rf / | cat');
    await expect(page.locator('.terminal__line--error').last()).toContainText('not supported');
    await page.getByTestId('terminal-input').press('ArrowUp');
    await expect(page.getByTestId('terminal-input')).toHaveValue('rm -rf / | cat');
    await page.getByRole('button', { name: 'Show a hint' }).first().click();
    await expect(page.locator('.hint').first()).toBeVisible();
    await expectNoHorizontalOverflow(page);
    await expectNoA11yViolations(page);
  });
});

test('labs index lists the lab and planned labs', async ({ page }) => {
  await page.goto('/labs');
  await page.locator('[data-testid="lab-card-kubernetes-cluster"] a').click();
  await expect(page).toHaveURL(/\/labs\/kubernetes-cluster$/);
  await page.goto('/labs/no-such-lab');
  await expect(page.getByTestId('not-found')).toBeVisible();
});
