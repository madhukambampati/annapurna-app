import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

test('study notes answer in four languages without uploading a question or downloading a model', async ({ page, baseURL }) => {
  const outbound: string[] = [];
  const allRequests: string[] = [];
  page.on('request', (request) => {
    allRequests.push(request.url());
    if (new URL(request.url()).origin !== new URL(baseURL!).origin) outbound.push(request.url());
  });
  await page.goto('/help');
  const code = 'tv-private-question-marker';
  for (const lang of ['en', 'te', 'hi', 'te-Latn']) {
    await page.getByLabel('Answer language').selectOption(lang);
    await page.getByLabel('Your question').fill(`DNS ${code}-${lang}`);
    await page.getByRole('button', { name: 'Ask', exact: true }).click();
    const answer = page.getByRole('log').locator(`p[lang="${lang}"]`);
    await expect(answer).toContainText(lang === 'en' ? 'DNS answers questions about names' : 'DNS');
  }
  expect(outbound).toEqual([]);
  expect(allRequests.join(' ')).not.toContain(code);
  expect(allRequests.some((url) => /tutor\.worker-|wllama.*\.wasm/.test(url))).toBe(false);
  expect(await page.evaluate((marker) => JSON.stringify(localStorage).includes(marker), code)).toBe(false);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole('button', { name: 'Clear conversation' }).click();
  await expect(page.getByRole('log')).toBeEmpty();
});

test('the lesson help link carries only a published lesson identifier and uses it as context', async ({ page }) => {
  await page.goto('/learn/ai/rag');
  await page.getByRole('link', { name: 'Ask about this lesson' }).click();
  await expect(page).toHaveURL(/\/help\?lesson=rag$/);
  await page.getByLabel('Your question').fill('What should I know about this lesson?');
  await page.getByRole('button', { name: 'Ask', exact: true }).click();
  await expect(page.getByRole('log')).toContainText('RAG first retrieves relevant passages');
});

test('the model needs consent and a failed download leaves study notes usable', async ({ page, baseURL, browserName }) => {
  test.skip(browserName !== 'chromium', 'The model consent check uses Chromium worker routing.');
  const headers = readFileSync(new URL('../dist/_headers', import.meta.url), 'utf8');
  const documentCsp = headers.match(/Content-Security-Policy: (.+)/)?.[1];
  const workerCsp = headers.match(/tutor\.worker-\*\n +! Content-Security-Policy\n +Content-Security-Policy: (.+)/)?.[1];
  expect(documentCsp).toBeTruthy();
  expect(workerCsp).toBeTruthy();
  await page.context().route(/\/assets\/tutor\.worker-.*\.js$/, async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': workerCsp! } });
  });
  await page.route(`${baseURL}/help`, async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': documentCsp! } });
  });
  let modelDownloads = 0;
  await page.context().route('https://huggingface.co/**', (route) => {
    modelDownloads++;
    return route.abort();
  });
  await page.goto('/help');
  await page.getByRole('button', { name: 'Set up on-device AI' }).click();
  expect(modelDownloads).toBe(0);
  await page.getByRole('button', { name: 'Confirm model download' }).click();
  await expect(page.getByTestId('tutor-status')).toContainText('could not load the model', { timeout: 25_000 });
  expect(modelDownloads).toBeGreaterThan(0);
  await page.getByLabel('Your question').fill('What is an AI agent?');
  await page.getByRole('button', { name: 'Ask', exact: true }).click();
  await expect(page.getByRole('log')).toContainText('read-only tool');
});

test('wrong-script and incomplete model replies fall back to the selected study note', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'The worker protocol test uses the browser with the model controls enabled.');
  await page.addInitScript(() => {
    class TestTutorWorker extends EventTarget {
      postMessage(message: { type: string; question?: string }) {
        const data = message.type === 'load'
          ? { type: 'ready' }
          : { type: 'result', text: 'An explanation in English.', truncated: message.question?.includes('incomplete') ?? false };
        queueMicrotask(() => this.dispatchEvent(new MessageEvent('message', { data })));
      }
      terminate() { /* no real worker was created */ }
    }
    Object.defineProperty(window, 'Worker', { value: TestTutorWorker });
  });

  await page.goto('/help');
  await page.getByRole('button', { name: 'Set up on-device AI' }).click();
  await page.getByRole('button', { name: 'Confirm model download' }).click();
  await expect(page.getByTestId('tutor-status')).toContainText('On-device AI is ready');
  await page.getByLabel('Answer language').selectOption('te');
  await page.getByLabel('Your question').fill('DNS ఏం చేస్తుంది?');
  await page.getByRole('button', { name: 'Ask', exact: true }).click();
  await expect(page.getByTestId('tutor-status')).toContainText('selected writing system');
  await expect(page.getByRole('log')).toContainText('వెబ్‌సైట్ పేరుకు');
  await expect(page.getByRole('log')).not.toContainText('An explanation in English.');

  await page.getByLabel('Answer language').selectOption('en');
  await page.getByLabel('Your question').fill('How does DNS work?');
  await page.getByRole('button', { name: 'Ask', exact: true }).click();
  await expect(page.getByRole('log')).toContainText('An explanation in English.');
  await expect(page.getByRole('log')).toContainText('DNS answers questions about names.');
  await page.getByLabel('Your question').fill('How does DNS work? (incomplete fixture)');
  await page.getByRole('button', { name: 'Ask', exact: true }).click();
  await expect(page.getByTestId('tutor-status')).toContainText('response was incomplete');
  await expect(page.getByRole('log').locator('section').last()).toContainText('DNS answers questions about names.');
});

test('lesson questions get a local explanation with the model disabled', async ({ page }) => {
  for (const id of ['variables-types-memory', 'hashing', 'sql-tables-joins', 'ci-pipelines', 'api-testing']) {
    await page.goto('/help?lesson=' + id);
    await page.getByRole('button', { name: 'Can you explain this lesson in simple words?' }).click();
    await page.getByRole('button', { name: 'Ask', exact: true }).click();
    const intro = JSON.parse(readFileSync('content/' + id + '/en.json', 'utf8')).introduction;
    await expect(page.getByRole('log')).toContainText([intro.meaning, intro.purpose, intro.example].join(' '));
    await expect(page.getByRole('log')).toContainText('From TechVisual study notes');
    await expect(page.getByRole('log').getByRole('link').first()).toHaveAttribute('href', /^\/learn\//);
  }
});

test('general Help gives the same definitions as the introductory lessons', async ({ page }) => {
  await page.goto('/help');
  for (const [question, expected] of [
    ['What is a variable?', 'A variable is a name for a value'],
    ['What is a variable in Python?', 'tickets = 2'],
    ['What is a loop?', 'A loop repeats instructions'],
    ['What is a database?', 'A database is an organised collection'],
    ['What does a test case mean?', 'A test case describes a situation'],
  ] as const) {
    await page.getByLabel('Your question').fill(question);
    await page.getByRole('button', { name: 'Ask', exact: true }).click();
    await expect(page.locator('.tutor__answer').last()).toContainText(expected);
  }
});

test('basic technology questions work offline without optional inference', async ({ page, context }) => {
  await page.goto('/help');
  await expect(page.getByLabel('Your question')).toBeVisible();
  await context.setOffline(true);
  for (const topic of ['Kubernetes','Docker','an API','a pod','Selenium','Cypress','Jenkins','Spark','Power BI','AWS','Azure','ETL testing','DNS']) {
    await page.getByLabel('Your question').fill('What is ' + topic + '?');
    await page.getByRole('button', { name:'Ask', exact:true }).click();
    await expect(page.locator('.tutor__answer').last()).toContainText(topic.replace(/^an? /, ''), { ignoreCase: true });
  }
});

test('a Tenglish question about loops goes directly to the Python exercise', async ({ page }) => {
  await page.goto('/help');
  await page.getByLabel('Answer language').selectOption('te-Latn');
  await page.getByLabel('Your question').fill('python lo loop ante enti');
  await page.getByRole('button', { name: 'Ask', exact: true }).click();
  const answers = page.getByRole('log');
  await expect(answers.locator('.tutor__answer')).toContainText('Loop ante oka panini malli malli cheyadam');
  await answers.getByRole('link', { name: 'Python lo practice cheyandi' }).click();
  await expect(page).toHaveURL('/programming/python?unit=start-3');
  await expect(page.locator('#program-heading')).toContainText('Repeat a packing task with a loop');
  await expect(page.getByRole('button', { name: 'Predict', exact: true })).toBeVisible();
});
