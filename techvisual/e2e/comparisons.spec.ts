import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

test('filters the comparison catalogue and opens the sourced guide', async ({ page }) => {
  await page.goto('/compare');
  await page.getByRole('searchbox', { name: 'Search comparisons' }).fill('terraform');
  await expect(page.getByRole('link', { name: 'RAG and fine-tuning' })).toHaveCount(0);
  await page.getByRole('link', { name: 'Terraform and Ansible' }).click();
  await expect(page.getByRole('heading', { name: 'Terraform', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Terraform language overview' })).toHaveAttribute('href', 'https://developer.hashicorp.com/terraform/language');
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
});

test('a bookmark survives navigation and can be removed', async ({ page }) => {
  await page.goto('/en/api-testing');
  const bookmark = page.getByRole('button', { name: 'Bookmark lesson' });
  await bookmark.click();
  await expect(bookmark).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/my-learning');
  const list = page.getByRole('region', { name: 'Bookmarked lessons' });
  await expect(list.getByRole('link')).toHaveCount(1);
  await list.getByRole('link').click();
  await bookmark.click();
  await expect(bookmark).toHaveAttribute('aria-pressed', 'false');
});
