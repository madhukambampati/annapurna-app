import { expect, test } from '@playwright/test';
import { CATALOG } from '../src/data/catalog';
import { expectNoHorizontalOverflow } from './helpers';

test('header and catalogue searches never put typed words in requests, history, storage or titles', async ({ page, isMobile }) => {
  const marker = 'privatecataloguequeryxyz';
  const requests: string[] = [];
  page.on('request', req => requests.push(JSON.stringify([req.url(), req.headers(), req.postData()])));
  const query = page.getByTestId('search-input');
  if (isMobile) {
    await page.goto('/search');
  } else {
    await page.goto('/');
    const header = page.getByTestId('header-search');
    await header.fill(marker);
    await header.press('Enter');
    await expect(page).toHaveURL(/\/search$/);
    await expect(query).toHaveValue(marker);
    await expect(header).toHaveValue('');
  }
  await query.fill(marker + 'now');
  await page.getByTestId('search-kind').selectOption('lesson');
  await expect(page).toHaveURL(/\/search\?type=lesson$/);
  await expect(query).toHaveValue(marker + 'now');
  await expect(page.getByTestId('search-empty')).toBeVisible();
  const visible = await page.evaluate(() => JSON.stringify([location.href, history.state, document.title, localStorage, sessionStorage]));
  expect(visible).not.toContain(marker);
  await page.reload();
  await expect(query).toHaveValue('');
  await expect(page.getByTestId('search-kind')).toHaveValue('lesson');
  expect(requests.join(' ')).not.toContain(marker);
});

test('filter-only search reaches every page and resets on text or category changes', async ({ page }) => {
  await page.goto('/search');
  const kind = page.getByTestId('search-kind');
  const next = page.getByRole('button', { name: 'Next page' });
  const previous = page.getByRole('button', { name: 'Previous page' });
  const pages = page.getByRole('navigation', { name: 'Search result pages' });
  const links = page.getByTestId('search-results').getByRole('link');
  for (const type of ['lesson', 'lab', 'scenario', 'assessment']) {
    const expected = CATALOG.filter(doc => doc.kind === type).map(doc => doc.url);
    const found: string[] = [];
    await kind.selectOption(type);
    await expect(page).toHaveURL(new RegExp('type=' + type + '$'));
    await expect(previous).toBeDisabled();
    for (let n = 0; n < Math.ceil(expected.length / 30); n++) {
      if (n > 0) {
        await next.click();
        await expect(page.locator('#results-heading')).toBeFocused();
      }
      await expect(pages).toContainText('Page ' + (n + 1) + ' of ' + Math.ceil(expected.length / 30));
      await expect(links).toHaveCount(Math.min(expected.length - n * 30, 30));
      found.push(...await links.evaluateAll(items => items.map(item => item.getAttribute('href')!)));
    }
    expect(found.sort()).toEqual(expected.sort());
    await expect(next).toBeDisabled();
    await expectNoHorizontalOverflow(page);
  }
  await previous.click();
  await expect(previous).toBeDisabled();
  await next.click();
  for (const value of ['డాకర్', 'नेटवर्क', '???', '💡']) {
    await page.getByTestId('search-input').fill(value);
    await expect(page.getByTestId('search-empty')).toContainText('English technology name');
    await expect(links).toHaveCount(0);
  }
  await page.getByTestId('search-input').clear();
  await expect(previous).toBeDisabled();
});
