import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

test('a typo suggests the beginner lesson and keeps the filter when accepted', async ({ page, isMobile }) => {
  if (isMobile) {
    await page.goto('/search?q=variabels');
  } else {
    await page.goto('/');
    await page.getByTestId('header-search').fill('variabels');
    await page.getByTestId('header-search').press('Enter');
  }
  const suggestion = page.getByTestId('search-suggestion');
  await expect(suggestion).toHaveText('Did you mean: variables?');
  const first = page.getByTestId('search-results').getByRole('link').first();
  await expect(first).toHaveAttribute('href', '/learn/programming/variables-types-and-memory');
  await expect(page.getByTestId('search-input')).toHaveValue('variabels');
  await page.getByTestId('search-kind').selectOption('lesson');
  await suggestion.press('Enter');
  await expect(page.getByTestId('search-input')).toHaveValue('variables');
  await expect(page.getByTestId('search-kind')).toHaveValue('lesson');
  await expect(suggestion).toHaveCount(0);
  await page.getByTestId('search-kind').selectOption('programming');
  await page.getByTestId('search-input').fill('programing');
  await expect(suggestion).toHaveText('Did you mean: programming?');
  await expect(page.getByTestId('search-results').locator('a[href="/programming"]')).toBeVisible();
  await page.getByTestId('search-kind').selectOption('lesson');
  await page.getByTestId('search-input').fill('pythn');
  await expect(suggestion).toHaveText('Did you mean: python?');
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
  await first.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Variables, types and memory');
});

test('Help suggests one relevant local destination on a miss and keeps questions private', async ({ page }) => {
  const marker = 'privatequestionxyz';
  const requests: string[] = [];
  page.on('request', request => requests.push(request.url()));
  await page.goto('/help');
  await expect(page.getByTestId('learning-help')).toContainText('study notes are available in English, Telugu, Hindi and Tenglish');
  for (const [lang, question] of [
    ['en', 'What is a variabel?'],
    ['te', 'డాకర అంటే ఏంటి?'],
    ['hi', 'डॉकरर क्या है?'],
    ['te-Latn', 'pythn ante enti?'],
  ] as const) {
    await page.getByLabel('Answer language').selectOption(lang);
    await page.getByLabel('Your question').fill(question + ' ' + marker);
    await page.getByRole('button', { name: 'Ask', exact: true }).click();
    const result = page.getByRole('log').locator('section').last();
    await expect(result.locator('.tutor__answer')).toHaveAttribute('lang', lang);
    await expect(result.getByRole('heading', { name: 'Closest matches' })).toBeVisible();
    const links = result.getByRole('link');
    await expect(links).toHaveCount(1);
    await expect(links.first()).toHaveAttribute('href', lang === 'te' || lang === 'hi' ? /^\/learn\/docker\// : /^\/learn\/programming\//);
    await expectNoHorizontalOverflow(page);
  }
  expect(requests.join(' ')).not.toContain(marker);
  expect(requests.some(url => /tutor\.worker-|wllama.*\.wasm/.test(url))).toBe(false);
  expect(page.url()).not.toContain(marker);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(marker);
  await expectNoA11yViolations(page);
  await page.getByTestId('closest-matches').last().getByRole('link').first().click();
  await expect(page).toHaveURL(/\/learn\/programming\/variables-types-and-memory$/);
});

test('unrecognised questions distinguish beginner suggestions from lesson context', async ({ page }) => {
  const marker = 'zzqvbbxq';
  const requests: string[] = [];
  page.on('request', request => requests.push(request.url()));
  const ask = async (question: string) => {
    await page.getByLabel('Your question').fill(question);
    await page.getByRole('button', { name: 'Ask', exact: true }).click();
    const result = page.getByRole('log').locator('section').last();
    await expect(result.getByRole('heading', { level: 3 })).toHaveText(question);
    await expect(result.getByRole('link')).toHaveCount(1);
    return result;
  };

  await page.goto('/help');
  for (const [language, example] of [
    ['en', 'exact answer'], ['te', 'జవాబు దొరకలేదు'], ['hi', 'सटीक जवाब नहीं मिला'], ['te-Latn', 'Exact answer dorakaledu'],
  ] as const) {
    await page.getByLabel('Answer language').selectOption(language);
    const result = await ask(marker + language.replace('-', ''));
    await expect(result.locator('.tutor__answer')).toHaveAttribute('lang', language);
    await expect(result.locator('.tutor__answer')).toContainText(example);
    await expect(result.getByRole('link')).toHaveAttribute('href', '/programming/python');
    await expect(result.getByRole('heading', { level: 4 })).toHaveText('Suggested starting points');
    await expectNoHorizontalOverflow(page);
  }

  await page.goto('/help?lesson=rag');
  const related = await ask('What does ' + marker + ' mean?');
  await expect(related.getByRole('heading', { level: 4 })).toHaveText('Related to your lesson');
  await expect(related.getByRole('link').first()).toHaveAttribute('href', '/learn/ai/rag');
  await expect(related).not.toContainText('From TechVisual study notes');
  const matched = await ask('What is a variabel?');
  await expect(matched.getByRole('heading', { level: 4 })).toHaveText('Closest matches');
  await expect(matched.getByRole('link').first()).toHaveAttribute('href', '/learn/programming/variables-types-and-memory');
  expect(requests.join(' ')).not.toContain(marker);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(marker);
});
