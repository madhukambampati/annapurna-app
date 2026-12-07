import { expect, test, type Page } from '@playwright/test';
import { lessonUrl } from './urls';

/**
 * Voice narration is disabled (DECISIONS.md D-017). A fake speech engine with
 * an English voice records any attempt to speak, so these tests prove that
 * nothing speaks even on a device that has voices.
 */
async function fakeSpeech(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as Record<string, unknown>;
    const log = { spoken: [] as string[], cancels: 0 };
    w.__speech = log;
    class Utterance {
      text: string;
      constructor(text: string) {
        this.text = text;
      }
    }
    const synth = {
      getVoices: () => [{ lang: 'en-US', name: 'Test voice', localService: true, default: true, voiceURI: 'test' }],
      speak(u: Utterance) {
        log.spoken.push(u.text);
      },
      cancel() {
        log.cancels += 1;
      },
      addEventListener() {},
      removeEventListener() {},
    };
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: Utterance, configurable: true });
  });
}
const speech = (page: Page) => page.evaluate(() => (window as unknown as { __speech: { spoken: string[]; cancels: number } }).__speech);

test.beforeEach(async ({ page }) => {
  await fakeSpeech(page);
});

test('no narration or Listen controls on a lesson, even when a voice exists', async ({ page }) => {
  await page.goto(lessonUrl('load-balancing'));
  await expect(page.getByTestId('step-description')).toBeVisible();
  await expect(page.getByTestId('ctrl-narration')).toHaveCount(0);
  await expect(page.getByTestId('listen-analogy')).toHaveCount(0);
  await expect(page.getByTestId('listen-explanation')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /listen|narration/i })).toHaveCount(0);
});

test('a saved "narration on" setting from an older version does not bring audio back', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('techvisual.narration', JSON.stringify({ on: true, rate: 1 })));
  await page.goto(lessonUrl('load-balancing'));
  await expect(page.getByTestId('step-description')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('techvisual.narration'))).toBeNull();
  await page.getByTestId('ctrl-play').click();
  await page.waitForTimeout(800);
  await page.getByTestId('ctrl-next').click();
  expect((await speech(page)).spoken).toEqual([]);
});

test('autoplay advances on its own timer without any speech events', async ({ page }) => {
  await page.goto(lessonUrl('load-balancing'));
  const progress = page.getByTestId('step-progress');
  await expect(progress).toContainText('Step 1 of');
  await page.getByTestId('ctrl-speed').selectOption('2');
  await page.getByTestId('ctrl-play').click();
  await expect(progress).toContainText('Step 2 of', { timeout: 4000 });
  await expect(progress).toContainText('Step 3 of', { timeout: 4000 });
  expect((await speech(page)).spoken).toEqual([]);
});

test('navigating to another page cancels any leftover speech', async ({ page }) => {
  await page.goto(lessonUrl('load-balancing'));
  await expect(page.getByTestId('step-description')).toBeVisible();
  const before = (await speech(page)).cancels;
  await page.evaluate(() => ((window as unknown as Record<string, unknown>).__sameDocument = true));
  const menu = page.getByRole('button', { name: 'Menu' });
  if (await menu.isVisible()) await menu.click();
  const from = page.url();
  await page.getByRole('link', { name: 'My Learning', exact: true }).first().click();
  await expect(page).not.toHaveURL(from);
  const sameDocument = await page.evaluate(() => (window as unknown as Record<string, unknown>).__sameDocument === true);
  // In-app navigation must cancel again; a full page load starts a fresh count that start-up cancels.
  await expect.poll(async () => (await speech(page)).cancels).toBeGreaterThan(sameDocument ? before : 0);
});

test('no audio-related errors in the console', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(lessonUrl('rag'));
  await page.getByTestId('ctrl-next').click();
  expect(errors.filter((e) => /speech|narrat|audio/i.test(e))).toEqual([]);
});
