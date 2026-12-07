import { expect, test, type Page } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

const run = async (page: Page, line: string) => {
  await page.getByTestId('terminal-input').fill(line);
  await page.getByTestId('terminal-input').press('Enter');
};
const task = (page: Page, id: string) => page.locator(`[data-task="${id}"]`);

test.describe('terminal labs', () => {
  test('networking: stale hosts entry and firewall', async ({ page }) => {
    await page.goto('/labs/networking');
    await expect(page.getByTestId('networking-lab')).toBeVisible();
    await run(page, 'dig api.shop.example.com');
    await expect(page.getByTestId('terminal-output')).toContainText('203.0.113.20');
    await expect(task(page, 'resolve')).toHaveAttribute('data-done', 'true');
    await run(page, 'curl -v https://api.shop.example.com/health');
    await expect(page.getByTestId('terminal-output')).toContainText('Trying 198.51.100.7:443');
    await run(page, "sudo sed -i '/api.shop.example.com/d' /etc/hosts");
    await run(page, 'ssh api-server');
    await expect(page.getByTestId('net-host')).toHaveText('api-server');
    await run(page, 'sudo ufw allow 443/tcp');
    await run(page, 'exit');
    await run(page, 'curl https://api.shop.example.com/health');
    await expect(page.getByTestId('terminal-output')).toContainText('"status":"ok"');
    for (const id of ['resolve', 'hosts', 'firewall', 'verify']) await expect(task(page, id)).toHaveAttribute('data-done', 'true');
    await expectNoHorizontalOverflow(page);
    await expectNoA11yViolations(page);
  });

  test('kafka: lag and scaling', async ({ page }) => {
    await page.goto('/labs/kafka');
    await run(page, 'traffic 300');
    await run(page, 'sleep 30');
    await run(page, 'kafka-consumer-groups.sh --describe --group email-service');
    await expect(page.getByTestId('terminal-output')).toContainText('LOG-END-OFFSET');
    await expect(task(page, 'lag')).toHaveAttribute('data-done', 'true');
    await run(page, 'scale email-service 8');
    await expect(page.getByTestId('kafka-idle')).toContainText('email-7, email-8');
    await expectNoHorizontalOverflow(page);
    await expectNoA11yViolations(page);
  });

  test('kafka: Reset keeps finished tasks; Start the lab over clears them (QA TV-024, TV-028)', async ({ page }) => {
    await page.goto('/labs/kafka');
    await run(page, 'produce --topic orders --key customer-42 --count 2');
    await expect(task(page, 'keys')).toHaveAttribute('data-done', 'true');
    await page.getByTestId('sim-reset').click();
    await expect(task(page, 'keys')).toHaveAttribute('data-done', 'true');
    await expect(page.getByTestId('lab-reset-note')).toContainText('stay done');
    await page.getByTestId('lab-start-over').click();
    await page.getByTestId('lab-start-over-confirm').click();
    await expect(task(page, 'keys')).toHaveAttribute('data-done', 'false');
    await expect(page.getByTestId('lab-start-over')).toHaveCount(0);
    await page.reload();
    await expect(task(page, 'keys')).toHaveAttribute('data-done', 'false');
    await run(page, 'sudo');
    await expect(page.getByTestId('terminal-output')).toContainText('command not found');
  });

  test('database: an index changes the plan', async ({ page }) => {
    await page.goto('/labs/database');
    await run(page, 'EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 42;');
    await expect(page.getByTestId('db-last')).toHaveAttribute('data-plan', 'seq');
    await run(page, 'CREATE INDEX orders_customer_idx ON orders (customer_id);');
    await run(page, 'EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 42;');
    await expect(page.getByTestId('db-last')).toHaveAttribute('data-plan', 'index');
    await expect(page.getByTestId('terminal-output')).toContainText('Index Scan using orders_customer_idx');
    await expect(task(page, 'index')).toHaveAttribute('data-done', 'true');
    await expectNoHorizontalOverflow(page);
    await expectNoA11yViolations(page);
  });

  test('api testing: an assertion catches a seeded bug', async ({ page }) => {
    await page.goto('/labs/api-testing');
    await run(page, 'curl -i http://localhost:3000/products/999');
    await run(page, 'expect status 404');
    await expect(page.getByTestId('terminal-output')).toContainText('✘ FAIL');
    await expect(page.getByTestId('api-bugs')).toContainText('unknown id');
    await expect(task(page, 'missing-product')).toHaveAttribute('data-done', 'true');
    await expectNoHorizontalOverflow(page);
    await expectNoA11yViolations(page);
  });

  test('ai evaluation: grades show in the panel and the report explains', async ({ page }) => {
    await page.goto('/labs/ai-evaluation');
    await run(page, 'eval show 6');
    await run(page, 'grade 6 unfaithful');
    await expect(page.locator('[data-case="6"]')).toContainText('unfaithful');
    await run(page, 'eval report');
    await expect(page.getByTestId('terminal-output')).toContainText('Faithful is not the same as correct');
    await expectNoHorizontalOverflow(page);
    await expectNoA11yViolations(page);
  });

  test('labs index lists all six labs and no planned section', async ({ page }) => {
    await page.goto('/labs');
    for (const id of ['kubernetes-cluster', 'networking', 'kafka', 'database', 'api-testing', 'ai-evaluation']) {
      await expect(page.locator(`a[href="/labs/${id}"]`).first()).toBeVisible();
    }
    await expect(page.getByRole('heading', { name: 'Planned labs' })).toHaveCount(0);
  });
});
