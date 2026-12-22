import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

const build = '/programming/python?unit=build';
const progress = 'techvisual.progress.more.v1';

test('a sample cannot earn a pass, saved code stays separate, and a different problem opens a day later', async ({ page }) => {
  await page.goto('/programming/python');
  await page.getByRole('link', { name: 'Build a checkout', exact: true }).click();
  const editor = page.getByLabel(/Your Python from line/);
  const all = page.getByRole('button', { name: /Check all/ });
  await editor.fill('print(3)');
  await page.getByRole('button', { name: 'Run first case' }).click();
  await expect(page.getByText(/This input works/)).toBeVisible();
  await all.click();
  await expect(page.getByText('1 of 5 cases passed.')).toBeVisible();
  await expect(page.getByText('0 of 8 passed')).toBeVisible();
  await page.getByText('Step through this run').click();
  await page.getByRole('button', { name: 'Next line' }).click();
  await page.getByRole('button', { name: 'Run to end' }).click();
  await page.getByRole('button', { name: /Show a hint/ }).click();
  await page.getByRole('button', { name: 'See a worked example' }).click();
  await expect(page.getByText(/The first line gives 4/)).toBeVisible();
  await editor.fill('print(qty)');
  await page.getByRole('button', { name: 'Save draft' }).click();
  await page.reload();
  await expect(editor).toHaveValue('print(qty)');
  await all.click();
  await expect(page.getByText('5 of 5 cases passed.')).toBeVisible();
  await expect(page.getByText(/First pass · 2 checks · With help/)).toBeVisible();
  await page.getByLabel('Why would a program').fill('One order could have a different number of packs.');
  await page.getByRole('button', { name: 'Compare reasoning' }).click();
  await expect(page.getByText(/by coincidence/)).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await page.getByRole('link', { name: /Next · Update a shelf/ }).click();
  await expect(page.getByRole('heading', { name: 'Update a shelf' })).toBeVisible();
  await page.goto(build + '&task=print&review=1');
  await expect(editor).toHaveValue('print(qty)');
  const raw = await page.evaluate(() => Object.entries(localStorage).filter(([key]) => key.startsWith('techvisual.progress')).join());
  expect(raw).toContain('pythonBuild');
  expect(raw).not.toContain('print(qty)');
  expect(raw).not.toContain('different number of packs');
  await page.evaluate(key => {
    const data = JSON.parse(localStorage.getItem(key)!);
    data.pythonBuild.print.passedAt = new Date(Date.now() - 25 * 3600000).toISOString();
    localStorage.setItem(key, JSON.stringify(data));
  }, progress);
  await page.goto('/my-learning');
  await page.getByRole('link', { name: /Try a different problem from memory/ }).click();
  await expect(editor).toHaveValue('');
  await editor.fill('print(item)\nprint(aisle)');
  await all.click();
  await expect(page.getByText(/First pass · 1 check · Without hints/)).toBeVisible();
  await page.goto('/my-learning');
  await expect(page.getByText(/1 follow-up passed/)).toBeVisible();
});

test('checkout checks a refusal, catches a faulty rule, and lets a learner retry an order safely', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(build + '&task=checkout');
  const editor = page.getByLabel(/Your Python from line/);
  const all = page.getByRole('button', { name: /Check all/ });
  const code = [
    'total = 0', 'if qty <= stock:', '    stock -= qty', '    net = qty * price',
    '    if net >= 500:', '        net -= 50', '    total = net + net * 5 // 100', 'print(total)', 'print(stock)',
  ].join('\n');
  await editor.fill(code.replace('>=', '>'));
  await all.click();
  await expect(page.getByText(/Check the first difference/)).toBeVisible();
  await editor.fill('if True:\nprint(1)');
  await page.getByRole('button', { name: 'Indent line by 4 spaces' }).click();
  await expect(editor).toHaveValue('if True:\n    print(1)');
  await editor.fill(code);
  await all.click();
  await expect(page.getByText(/All outputs match/)).toBeVisible();
  await expect(page.getByText('₹472 due · 5 left')).toBeVisible();
  await page.getByRole('slider', { name: 'On shelf' }).press('Home');
  await expect(page.getByText('₹0 due · 0 left')).toBeVisible();
  await page.getByRole('button', { name: 'Run this sale' }).click();
  await expect(page.getByText(/This input works/)).toBeVisible();
  const project = page.getByTestId('python-take-home');
  await project.locator('summary').first().click();
  await expect(project.getByText(/Return the saved receipt/)).toBeVisible();
  await project.getByLabel('Units requested').selectOption('3');
  await expect(project.getByText(/Reject the change/)).toBeVisible();
  await project.getByLabel('Ticket').selectOption('B');
  await expect(project.getByText(/separate purchase/)).toBeVisible();
  await project.getByLabel('Units requested').selectOption('4');
  await expect(project.getByText(/Only three units/)).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
  expect(errors).toEqual([]);
});
