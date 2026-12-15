import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow } from './helpers';

test('Linux grants service credit on recovery and separates saved tasks from the current run', async ({ page }) => {
  await page.goto('/labs/linux-server');
  const command = page.getByTestId('terminal-input');
  const send = async (line: string) => {
    await command.fill(line);
    await command.press('Enter');
  };
  const log = page.getByTestId('terminal-output');
  const service = page.locator('[data-task="service"]');
  const health = page.getByTestId('linux-status');
  const notice = page.getByTestId('lab-reset-feedback');
  const lines = log.locator('.terminal__line');
  await expect(lines).toHaveCount(1);
  await page.getByTestId('terminal-run').click();
  await send('   ');
  await expect(lines).toHaveCount(1);
  await send('systemctl restart shop-api');
  await expect(health).toContainText('failed');
  await expect(service).toHaveAttribute('data-done', 'false');

  for (const line of ['df -h', 'du -sh /var/log/shop/*', 'truncate -s 0 /var/log/shop/debug.log']) await send(line);
  await expect(page.locator('.lab-page > .lab-onramp')).toContainText('recommend checking journalctl -u shop-api');
  await send('systemctl restart shop-api');
  await expect(health).toContainText('active (running)');
  await expect(service).toHaveAttribute('data-done', 'true');
  for (const line of ['kill 2417', 'kill -9 2417', 'chmod +x /opt/backup.sh', '/opt/backup.sh']) await send(line);
  await expect(page.getByRole('heading', { name: 'Lab tasks complete', exact: true })).toBeVisible();

  await page.getByTestId('sim-reset').click();
  await expect(notice).toContainText('Simulation reset. Your completed tasks still count.');
  await expect(health).toContainText('failed');
  await expect(lines).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Lab tasks complete · saved progress' })).toBeVisible();
  await expect(page.getByText(/You earned these tasks in a previous run/)).toBeVisible();
  await expect(page.locator('[data-task][data-done=true]')).toHaveCount(5);
  await page.reload();
  await expect(service).toHaveAttribute('data-done', 'true');
  await expect(page.getByText(/You earned these tasks in a previous run/)).toBeVisible();
  await page.getByTestId('lab-start-over').click();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(service).toHaveAttribute('data-done', 'true');
  await page.getByTestId('lab-start-over').click();
  await page.getByTestId('lab-start-over-confirm').click();
  await expect(notice).toContainText('Task progress cleared.');
  await expect(page.getByRole('heading', { name: 'Your next lab task' })).toBeVisible();
  await expect(page.locator('[data-task][data-done=false]')).toHaveCount(5);
  await expectNoHorizontalOverflow(page);
});
