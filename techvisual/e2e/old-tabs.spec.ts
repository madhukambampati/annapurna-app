import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { STORAGE_KEYS } from '../src/lib/storage';

// Real store code from two releases that are already on learners' devices.
// It runs in its own tab, so the browser delivers genuine storage events.
interface OldTab {
  store: { get(): { pythonBuild?: object; lessons: object }; update(fn: (p: object) => object): void; clearAll(): boolean };
  mark(p: object, lesson: string, section: string, now: Date): object;
}
const build = '/programming/python?unit=build';
const passed = (page: Page, n: number) => expect(page.getByText(`${n} of 8 passed`)).toBeVisible();

async function oldTab(context: BrowserContext, release: string) {
  const page = await context.newPage();
  await page.goto('/robots.txt');
  await page.addScriptTag({ path: fileURLToPath(new URL(`./fixtures/progress-store-${release}.js`, import.meta.url)) });
  return page;
}
const study = (page: Page, section: string) => page.evaluate(name => {
  const { store, mark } = (globalThis as unknown as { oldTab: OldTab }).oldTab;
  store.update(p => mark(p, 'rag', name, new Date()));
}, section);

async function solve(page: Page, task: string, code: string) {
  await page.goto(build + '&task=' + task);
  await page.getByLabel(/Your Python from line/).fill(code);
  await page.getByRole('button', { name: /Check all/ }).click();
  await expect(page.getByText('5 of 5 cases passed.')).toBeVisible();
}
const main = (page: Page) => page.evaluate(key => JSON.parse(localStorage.getItem(key)!), STORAGE_KEYS.progress);

for (const release of ['9d5a511', '169a9a9']) {
  test(`practice survives an idle, a used and a later ${release} tab`, async ({ context, page }) => {
    const old = await oldTab(context, release);
    await solve(page, 'print', 'print(qty)');
    await passed(page, 1);
    // Twice, because a second repair used to overwrite the only safety copy.
    for (const section of ['analogy', 'diagram']) {
      await study(old, section);
      await expect.poll(async () => (await main(page)).lessons.rag.sections).toContain(section);
      await passed(page, 1);
      await page.reload();
      await passed(page, 1);
    }
    await old.close();
    const last = await oldTab(context, release);
    await study(last, 'quiz');
    await page.reload();
    await passed(page, 1);
    expect((await main(page)).lessons.rag.sections).toEqual(['analogy', 'diagram', 'quiz']);
    expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEYS.damagedProgress)).toBeNull();
    await page.goto('/my-learning');
    await expect(page.getByTestId('my-learning')).toBeVisible();
    await expect(page.getByTestId('progress-recovery')).toHaveCount(0);
  });

  test(`deleting progress in a ${release} tab also deletes practice`, async ({ context, page }) => {
    const old = await oldTab(context, release);
    await solve(page, 'print', 'print(qty)');
    await old.evaluate(() => (globalThis as unknown as { oldTab: OldTab }).oldTab.store.clearAll());
    await passed(page, 0);
    await page.reload();
    await passed(page, 0);
  });
}

test('practice saved by 169a9a9 and then removed by 9d5a511 comes back', async ({ context, page }) => {
  await page.goto('/robots.txt');
  await page.evaluate(({ key }) => localStorage.setItem(key, JSON.stringify({
    version: 2, lessons: {}, quizzes: {}, labs: {}, scenarios: {}, checklists: {}, assessments: [], bookmarks: [], recent: [], activityDays: [],
    pythonBuild: { print: { checks: 2, helped: false, passedAt: '2026-12-22T10:00:00.000Z' } },
  })), { key: STORAGE_KEYS.progress });
  const old = await oldTab(context, '9d5a511');
  expect((await main(old)).pythonBuild).toBeUndefined();
  await page.goto(build);
  await passed(page, 1);
  await study(old, 'analogy');
  await page.reload();
  await passed(page, 1);
});
