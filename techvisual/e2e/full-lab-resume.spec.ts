import { expect, test, type Page } from '@playwright/test';
import { STORAGE_KEYS } from '../src/lib/storage';
import { expectNoHorizontalOverflow } from './helpers';

async function run(page: Page, ...lines: string[]) {
  const input = page.getByTestId('terminal-input');
  for (const line of lines) {
    await input.fill(line);
    await input.press('Enter');
  }
}

const task = (page: Page, id: string) => page.locator(`[data-task="${id}"]`);
const exercises = [
  { slug: 'docker', key: STORAGE_KEYS.docker, id: 'port', panel: 'docker-containers', text: 'localhost:8080',
    commands: ['docker run -d --name web -p 8080:80 shop-web:1.0', 'curl localhost:8080'], verify: 'curl localhost:8080', output: 'Welcome' },
  { slug: 'database', key: STORAGE_KEYS.database, id: 'index', panel: 'db-indexes', text: 'orders_customer_idx',
    commands: ['CREATE INDEX orders_customer_idx ON orders (customer_id);', 'EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 42;'],
    verify: 'EXPLAIN SELECT * FROM orders WHERE customer_id = 42;', output: 'Index Scan using orders_customer_idx' },
  { slug: 'linux-server', key: STORAGE_KEYS.linux, id: 'free-space', panel: 'linux-disk', text: '43%',
    commands: ['truncate -s 0 /var/log/shop/debug.log'], verify: 'df -h', output: '43%' },
  { slug: 'kubernetes-cluster', key: STORAGE_KEYS.kubernetes, id: 'scale', panel: 'deploy-status', text: '5 of 5 pods',
    commands: ['kubectl scale deployment web --replicas=5', 'sleep 20'], verify: 'kubectl get deployments', output: '5/5' },
];
for (const ex of exercises) {
  test('Full lab restores working state and clears it on reset · ' + ex.slug, async ({ page }) => {
    await page.goto('/labs/' + ex.slug);
    if (ex.slug === 'kubernetes-cluster') await page.getByTestId('sim-auto').click();
    await run(page, ...ex.commands);
    await expect(task(page, ex.id)).toHaveAttribute('data-done', 'true');
    await page.reload();
    await expect(page.getByTestId(ex.panel)).toContainText(ex.text);
    await expect(page.getByTestId('terminal-output')).toContainText(ex.commands[0]!);
    await expect(page.getByTestId('prior-task-credit')).toHaveCount(0);
    await run(page, 'clear', ex.verify);
    await expect(page.getByTestId('terminal-output')).toContainText(ex.output);
    await expectNoHorizontalOverflow(page);
    await page.getByTestId('sim-reset').click();
    await expect(page.getByTestId(ex.panel)).not.toContainText(ex.text);
    expect(await page.evaluate(key => localStorage.getItem(key), ex.key)).toBeNull();
    await page.reload();
    await expect(page.getByTestId('prior-task-credit')).toBeVisible();
    await page.getByTestId('lab-start-over').click();
    await page.getByTestId('lab-start-over-confirm').click();
    await expect(task(page, ex.id)).toHaveAttribute('data-done', 'false');
  });
}

test('Full lab awards credit only after evidence and undo restores the previous world', async ({ page }) => {
  await page.goto('/labs/database');
  await page.getByTestId('lab-starter-action').click();
  await expect(page.getByTestId('terminal-input')).toHaveValue('\\d orders');
  await expect(task(page, 'explore')).toHaveAttribute('data-done', 'false');
  await page.getByTestId('terminal-run').click();
  await expect(task(page, 'explore')).toHaveAttribute('data-done', 'true');
  const sql = 'SELECT * FROM orders WHERE customer_id = 42;';
  await run(page, sql);
  await expect(task(page, 'slow')).toHaveAttribute('data-done', 'false');
  await run(page, 'EXPLAIN ANALYZE ' + sql);
  await expect(task(page, 'slow')).toHaveAttribute('data-done', 'true');
  await page.goto('/labs/linux-server');
  await run(page, 'df -h', 'du -sh /var/log/*');
  await expect(task(page, 'disk')).toHaveAttribute('data-done', 'false');
  await run(page, 'du -sh /var/log/shop/*');
  await expect(task(page, 'disk')).toHaveAttribute('data-done', 'true');
  await page.goto('/labs/docker');
  await run(page, 'docker images', 'docker build -t shop-web:1.1 -f Dockerfile.multistage .');
  await expect(task(page, 'size')).toHaveAttribute('data-done', 'false');
  await run(page, 'docker images');
  await expect(task(page, 'size')).toHaveAttribute('data-done', 'true');
  await page.getByTestId('lab-undo').click();
  await page.getByTestId('lab-undo').click();
  await page.reload();
  await expect(page.getByTestId('docker-volumes')).not.toContainText('shop-web:1.1');
  await expect(page.getByTestId('prior-task-credit')).toBeVisible();
});

test('simulated Git reset keeps earned credit while showing that the merge is gone', async ({ page }) => {
  await page.goto('/labs/git');
  await run(page, 'git merge feature/discount', 'edit price.py', 'git add price.py', 'git commit -m "Keep both"');
  await expect(task(page, 'merge')).toHaveAttribute('data-done', 'true');
  await run(page, 'git reset --hard HEAD~1');
  await expect(page.getByTestId('prior-task-credit')).toBeVisible();
  await page.getByTestId('lab-undo').click();
  await expect(page.getByTestId('prior-task-credit')).toHaveCount(0);
  await run(page, 'git reset --hard HEAD~1', 'git switch -c docs/next');
  await page.reload();
  await expect(page.getByTestId('git-head')).toContainText('docs/next');
  await expect(page.getByTestId('prior-task-credit')).toBeVisible();
  await expect(task(page, 'merge')).toHaveAttribute('data-done', 'true');
});

test('continuous batching compares against the serial measurement from before reload', async ({ page }) => {
  await page.goto('/labs/inference-serving');
  await run(page, 'benchmark steady');
  await expect(task(page, 'baseline')).toHaveAttribute('data-done', 'true');
  await page.reload();
  await expect(page.getByTestId('inference-results')).toContainText('serial · bf16');
  await expect(page.getByTestId('terminal-output')).toContainText('benchmark steady');
  await expect(task(page, 'compare')).toHaveAttribute('data-done', 'false');
  await run(page, 'set scheduler continuous', 'benchmark steady');
  await expect(task(page, 'compare')).toHaveAttribute('data-done', 'true');
  await expect(page.getByTestId('terminal-output')).toContainText('Serial baseline:');
  await page.getByTestId('lab-undo').click();
  await page.reload();
  await expect(page.getByTestId('prior-task-credit')).toBeVisible();
  await run(page, 'benchmark steady');
  await expect(page.getByTestId('prior-task-credit')).toHaveCount(0);
  await expectNoHorizontalOverflow(page);
});

const otherTerminals = [
  ['networking', STORAGE_KEYS.networking],
  ['kafka', STORAGE_KEYS.kafka],
  ['api-testing', STORAGE_KEYS.api],
  ['ai-evaluation', STORAGE_KEYS.evaluation],
  ['web-security', STORAGE_KEYS.security],
  ['terraform', STORAGE_KEYS.terraform],
  ['incident-response', STORAGE_KEYS.incident],
  ['ui-automation', STORAGE_KEYS.uiTests],
  ['ml-training', STORAGE_KEYS.ml],
] as const;
for (const [slug, key] of otherTerminals) {
  test('preserves the panel and command transcript until reset · ' + slug, async ({ page }) => {
    await page.goto('/labs/' + slug);
    const input = page.getByTestId('terminal-input');
    await page.getByTestId('lab-starter-action').click();
    const line = await input.inputValue();
    expect(line.length).toBeGreaterThan(0);
    await input.press('Enter');
    const output = page.getByTestId('terminal-output');
    await expect(output).toContainText(line);
    const before = await output.innerText();
    const panel = page.locator('.lab__grid > section').first();
    const summary = await panel.innerText();
    await page.reload();
    await expect(output).toContainText(line);
    expect(await output.innerText()).toBe(before);
    expect(await panel.innerText()).toBe(summary);
    await input.press('ArrowUp');
    await expect(input).toHaveValue(line);
    await page.getByTestId('sim-reset').click();
    expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
    await page.reload();
    await input.press('ArrowUp');
    await expect(input).toHaveValue('');
  });
}
