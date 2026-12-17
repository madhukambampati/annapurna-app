import { expect, test, type Page } from '@playwright/test';
import { LABS } from '../src/data/labs';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

const run = async (page: Page, line: string) => {
  await page.getByTestId('terminal-input').fill(line);
  await page.getByTestId('terminal-input').press('Enter');
};
const task = (page: Page, id: string) => page.locator(`[data-task="${id}"]`);

test.describe('terminal labs', () => {
  test('Terraform credits an auto-approved drift repair immediately and supports finishing the lab', async ({ page }) => {
    await page.goto('/labs/terraform');
    await run(page, 'terraform init');
    await expect(task(page, 'drift')).toHaveAttribute('data-done', 'false');
    await run(page, 'terraform apply -auto-approve');
    await expect(task(page, 'drift')).toHaveAttribute('data-done', 'true');
    await run(page, 'terraform plan');
    await expect(page.getByTestId('terminal-output')).toContainText('No changes');
    for (const command of [
      'set web_sg.ssh_cidr 203.0.113.0/24', 'set bucket.block_public true', 'terraform apply -auto-approve',
      'set web.ami ami-0e1f2a3b4c5d6e7f8', 'terraform plan',
    ]) await run(page, command);
    await expect(page.getByRole('heading', { name: 'Tasks (5 of 5 done)' })).toBeVisible();
  });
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
    await run(page, 'curl -i -X DELETE http://localhost:3000/orders/42');
    await expect(page.getByTestId('terminal-output')).toContainText('HTTP/1.1 401 Unauthorized');
    await expect(task(page, 'delete-without-auth')).toHaveAttribute('data-done', 'false');
    await run(page, 'expect status 401');
    await expect(task(page, 'delete-without-auth')).toHaveAttribute('data-done', 'true');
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

  test('labs index lists every lab and no planned section', async ({ page }) => {
    await page.goto('/labs');
    for (const { id } of LABS) {
      await expect(page.locator(`a[href="/labs/${id}"]`).first()).toBeVisible();
    }
    await expect(page.getByRole('heading', { name: 'Planned labs' })).toHaveCount(0);
  });

  /** Walk through every task of each newer lab in the browser and check that the task list and panel follow. */
  const WALKTHROUGHS: Record<string, { lines: string[]; panel: [string, string] }> = {
    'linux-server': {
      lines: ['df -h', 'du -sh /var/log/shop/*', 'truncate -s 0 /var/log/shop/debug.log', 'journalctl -u shop-api', 'sudo systemctl restart shop-api', 'top', 'kill 2417', 'kill -9 2417', 'chmod +x /opt/backup.sh', '/opt/backup.sh'],
      panel: ['linux-disk', '43%'],
    },
    docker: {
      lines: [
        'docker ps -a', 'docker images', 'docker run -d --name web -p 8080:80 shop-web:1.0', 'curl localhost:8080',
        'docker logs api', 'docker rm api', 'docker run -d --name api -e DATABASE_URL=postgres://shop:shop@db:5432/shop shop-api:2.1',
        'docker run -d --name db -e POSTGRES_PASSWORD=pw -v shopdata:/var/lib/postgresql/data postgres:16', 'docker exec db psql -c "insert sample orders"',
        'docker rm -f db', 'docker run -d --name db -e POSTGRES_PASSWORD=pw -v shopdata:/var/lib/postgresql/data postgres:16', 'docker exec db psql -c "select count(*) from orders"',
        'docker build -t shop-web:1.1 -f Dockerfile.multistage .', 'docker images',
      ],
      panel: ['docker-volumes', 'shopdata (3 orders)'],
    },
    git: {
      lines: [
        'git status', 'git log --oneline --all --graph', 'git switch -c docs/readme', 'append README.md "Run tests with: pytest"', 'git add README.md', 'git commit -m "Document tests"',
        'git switch main', 'git merge feature/discount', 'edit price.py', 'git add price.py', 'git commit -m "Merge discount"', 'git revert e4d2a91', 'git push',
      ],
      panel: ['git-status', 'GBP (bad commit reverted and pushed)'],
    },
    'web-security': {
      lines: [
        'curl -d "user=alice&password=wonderland" http://shop.local/api/login', 'curl -H "Authorization: Bearer tok_alice_7f3a" http://shop.local/api/orders/1001',
        'curl -H "Authorization: Bearer tok_alice_7f3a" http://shop.local/api/orders/1002', 'patch apply ownership-check', 'curl -H "Authorization: Bearer tok_alice_7f3a" http://shop.local/api/orders/1002',
        `curl "http://shop.local/api/products?search=lamp'"`, 'patch apply parameterised-query', `curl "http://shop.local/api/products?search=lamp'"`,
        'curl http://shop.local/api/admin/users', 'patch apply require-admin-role', 'curl -i http://shop.local/api/admin/users',
        'grep -rn "sk_live" src/', 'patch apply move-secret-to-env', 'secrets rotate payments-key',
      ],
      panel: ['sec-findings', 'fixed and re-tested'],
    },
    terraform: {
      lines: ['terraform init', 'terraform plan', 'set web_sg.ssh_cidr 203.0.113.0/24', 'set bucket.block_public true', 'terraform plan -out tf.plan', 'terraform apply tf.plan', 'set web.ami ami-0e1f2a3b4c5d6e7f8', 'terraform plan'],
      panel: ['tf-cloud', '203.0.113.0/24'],
    },
    'incident-response': {
      lines: ['alerts', 'metrics checkout', 'status post "Some checkouts are failing. We are investigating and will update in 15 minutes."', 'logs checkout --level error', 'trace 7f3a91', 'deploys', 'rollback checkout', 'sleep 5', 'postmortem answer b'],
      panel: ['incident-rate', '0.3%'],
    },
    'ui-automation': {
      lines: [
        'npx playwright test', 'npx playwright test cart.spec.ts --repeat-each 10', 'edit cart.spec.ts wait auto', 'npx playwright test cart.spec.ts --repeat-each 10',
        'a11y scan /checkout', 'app fix button-name', 'app fix image-alt', 'a11y scan /checkout',
        `edit checkout.spec.ts locator "getByRole('button', { name: 'Place order' })"`, 'npx playwright test checkout.spec.ts',
      ],
      panel: ['ui-status', 'no violations found by axe'],
    },
    'ml-training': {
      lines: [
        'data describe', 'data nulls', 'data fill monthly_spend median', 'train --model tree --max-depth 5', 'data drop cancellation_date',
        'train --model tree --max-depth 20', 'train --model tree --max-depth 5', 'deploy', 'monitor --week 8', 'retrain --include-recent', 'monitor --week 8',
      ],
      panel: ['ml-status', 'retrained with recent data'],
    },
  };

  for (const [id, { lines, panel }] of Object.entries(WALKTHROUGHS)) {
    test(`${id}: a walkthrough completes every task`, async ({ page }) => {
      const lab = LABS.find((l) => l.id === id)!;
      await page.goto(`/labs/${id}`);
      await expect(page.getByTestId(`${id}-lab`)).toBeVisible();
      for (const line of lines) await run(page, line);
      await expect(page.getByTestId(panel[0])).toContainText(panel[1]);
      for (const t of lab.tasks) await expect(task(page, t.id), `${id}: ${t.id}`).toHaveAttribute('data-done', 'true');
      await expectNoHorizontalOverflow(page);
      await expectNoA11yViolations(page);
    });
  }
});
