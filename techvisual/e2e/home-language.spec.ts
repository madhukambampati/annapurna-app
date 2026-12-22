import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

test('the first coding action opens the Python greeting in either home language', async ({ page }) => {
  await page.goto('/');
  const start = page.getByTestId('cta-start');
  await expect(start).toHaveAccessibleName('New to coding? Start here');
  await expect(start).toHaveAttribute('href', '/programming/python?unit=first-greeting');
  await page.getByTestId('home-language').click();
  await expect(start).toHaveAccessibleName('కోడింగ్ కొత్తా? ఇక్కడ మొదలుపెట్టండి');
  await start.click();
  await expect(page).toHaveURL('/programming/python?unit=first-greeting');
  await expect(page.locator('#program-heading')).toContainText('Run a welcome message at the counter');
});

test('a first visit shows one order to follow, and saved work replaces it', async ({ page }) => {
  await page.goto('/');
  const begin = page.getByTestId('home-begin');
  await expect(begin.getByRole('heading', { level: 2 })).toHaveText('Start here');
  await expect(begin.getByRole('listitem')).toHaveCount(3);
  await page.getByTestId('home-language').click();
  await expect(begin.getByRole('heading', { level: 2 })).toHaveText('ఇక్కడ మొదలుపెట్టండి');
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
  await begin.getByRole('link').nth(1).click();
  await expect(page).toHaveURL('/career-paths');
  await page.getByTestId('path-devops').getByRole('link').click();
  await page.getByTestId('start-journey').click();
  await page.goto('/');
  await expect(page.getByTestId('continue-learning')).toBeVisible();
  await expect(begin).toHaveCount(0);
});

test('switch the home and its live web request to Telugu without losing the step', async ({ page }) => {
  await page.goto('/');
  await page.locator('.sim-step').click();
  const language = page.getByTestId('home-language');
  await language.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('lang', 'te');
  await expect(page.locator('#home-title')).toContainText('నేర్చుకోండి');
  await expect(page).toHaveTitle(/నేర్చుకోండి/);
  await expect(page.locator('.network-preview')).toHaveAttribute('data-step', '1');
  await expect(page.locator('.sim-caption')).toContainText('డేటాబేస్');
  await expect(page.locator('.home-language-note')).toContainText('ఇంగ్లీషులో');
  await expect(page.locator('.totals strong')).toHaveText(['30', '137', '46', '21']);
  await expect(page.getByTestId('path-qa-automation')).toContainText('మాన్యువల్');
  await expect(page.getByTestId('lesson-card-open-a-website')).toContainText('వెబ్‌సైట్');
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);

  await page.reload();
  await expect(language).toHaveText('English');
  await page.getByRole('link', { name: 'తెలుగులో అడగండి' }).click();
  await expect(page.getByLabel('Answer language')).toHaveValue('te');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.goBack();
  await page.getByTestId('lesson-card-open-a-website').getByRole('link').first().click();
  await expect(page).toHaveURL(/\/learn\//);
  await expect(page).toHaveTitle(/\(English\)$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.goBack();
  await expect(language).toHaveText('English');
  await language.click();
  await expect(page.locator('#home-title')).toContainText('Learn tech');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('.home-language-note')).toHaveCount(0);
});

test('a blocked preference store still allows a temporary language choice', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Disabled', 'SecurityError'); } });
  });
  await page.goto('/');
  await page.getByTestId('home-language').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'te');
  await page.locator('.sim-step').click();
  await expect(page.locator('.sim-caption')).toContainText('డేటాబేస్');
  await page.reload();
  await expect(page.getByTestId('home-language')).toHaveText('తెలుగు');
});

test('the first paint uses the saved homepage language while scripts load', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('techvisual.lang', 'te'));
  let resume!: () => void;
  const wait = new Promise<void>(resolve => { resume = resolve; });
  await page.route('**/assets/index-*.js', async route => { await wait; await route.continue(); });
  try {
    await page.goto('/', { waitUntil: 'commit' });
    await expect(page.locator('#first-read h1:visible')).toHaveCount(1);
    await expect(page.locator('#first-read h1:visible')).toContainText('నేర్చుకోండి');
  } finally {
    resume();
  }
  await expect(page.getByTestId('home-language')).toHaveText('English');
  await expect(page.locator('#first-read')).toHaveCount(0);
});

test('header and catalogue searches have distinct landmark names and accessible controls', async ({ page }) => {
  await page.goto('/search');
  const site = page.getByRole('search', { name: 'Site search' });
  const catalogue = page.getByRole('search', { name: 'Catalogue search and filters' });
  await expect(site.getByRole('button', { name: 'Search TechVisual', exact: true })).toBeVisible();
  await expect(catalogue.getByRole('searchbox')).toHaveAccessibleName('Search lessons, labs and career paths');
  if (await page.getByTestId('header-search').isVisible()) {
    await page.keyboard.press('Control+k');
    const input = site.getByRole('combobox');
    await expect(input).toBeFocused();
    await expect(input).toHaveAccessibleName('Search lessons and resources across TechVisual');
    await input.fill('kuber');
    await expect(site.getByRole('listbox')).toBeVisible();
    await input.press('ArrowDown');
    await expect(site.getByRole('option', { selected: true })).toContainText('Kubernetes');
    await expect(input).toBeFocused();
    await expectNoHorizontalOverflow(page);
    await expectNoA11yViolations(page);
    await input.press('Escape');
    await expect(input).not.toBeFocused();
    await expect(input).toHaveValue('');
    await expect(site.getByRole('listbox')).toBeHidden();
    await expect(page).toHaveURL('/search');
    await input.fill('kubernetes');
    await expect(site.getByRole('listbox')).toBeVisible();
    await input.press('ArrowDown');
    await input.press('Enter');
    await expect(page).toHaveURL('/learn/kubernetes');
    await expect(page.locator('main h1')).toContainText('Kubernetes');
  }
  await expectNoA11yViolations(page);
});
