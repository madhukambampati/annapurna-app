import { expect, test, type Page } from '@playwright/test';
import { lessonUrl } from './urls';

/**
 * Optional Read aloud for diagram steps (DECISIONS.md D-020). A fake speech
 * engine with an English voice records what is spoken and lets the test decide
 * when each utterance ends, so we can prove that Play waits for the voice.
 */
async function fakeSpeech(page: Page, withVoice = true) {
  await page.addInitScript((hasVoice) => {
    const w = window as unknown as Record<string, unknown>;
    const log = { spoken: [] as string[], cancels: 0, pauses: 0, resumes: 0 };
    w.__speech = log;
    let current: { onend?: () => void } | null = null;
    w.__endSpeech = () => {
      const u = current;
      current = null;
      u?.onend?.();
    };
    class Utterance {
      text: string;
      onend?: () => void;
      onerror?: () => void;
      constructor(text: string) {
        this.text = text;
      }
    }
    const synth = {
      getVoices: () => (hasVoice ? [{ lang: 'en-US', name: 'Test voice', localService: true, default: true, voiceURI: 'test' }] : []),
      speak(u: Utterance) {
        log.spoken.push(u.text);
        current = u;
      },
      cancel() {
        log.cancels += 1;
        current = null;
      },
      pause() { log.pauses++; },
      resume() { log.resumes++; },
      addEventListener() {},
      removeEventListener() {},
    };
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: Utterance, configurable: true });
  }, withVoice);
}
const speech = (page: Page) => page.evaluate(() => (window as unknown as { __speech: { spoken: string[]; cancels: number; pauses: number; resumes: number } }).__speech);
const endSpeech = (page: Page) => page.evaluate(() => (window as unknown as { __endSpeech: () => void }).__endSpeech());

test('Read aloud is offered, off by default, and silent until turned on', async ({ page }) => {
  await fakeSpeech(page);
  await page.goto(lessonUrl('load-balancing'));
  const toggle = page.getByTestId('ctrl-read-aloud');
  await expect(toggle).toBeVisible();
  await expect(page.getByText(/Read aloud is unavailable/)).toHaveCount(0);
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await page.getByTestId('ctrl-next').click();
  expect((await speech(page)).spoken).toEqual([]);
  await expect(page.getByTestId('listen-analogy')).toHaveCount(0);
});

test('a visible explanation replaces the toggle when the device has no voice', async ({ page }) => {
  await fakeSpeech(page, false);
  await page.goto(lessonUrl('load-balancing'));
  await expect(page.getByTestId('step-description')).toBeVisible();
  await expect(page.getByTestId('ctrl-read-aloud')).toHaveCount(0);
  await expect(page.locator('#lesson-intro')).toContainText('Read aloud is unavailable');
  await expect(page.locator('.view-controls').getByText(/Read aloud is unavailable/)).toBeVisible();
  expect((await speech(page)).spoken).toEqual([]);
});

test('the introduction explains how to continue if speech synthesis is unsupported', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'speechSynthesis', { value: undefined }));
  await page.goto(lessonUrl('variables-types-memory'));
  await expect(page.locator('#lesson-intro').getByText(/Read aloud is unavailable/)).toBeVisible();
  await expect(page.getByTestId('visual-workshop').getByRole('button', { name: 'Run next line' })).toBeEnabled();
});

test('turned on, it reads the current step and each new step, and is remembered', async ({ page }) => {
  await fakeSpeech(page);
  await page.goto(lessonUrl('load-balancing'));
  const caption = page.getByTestId('step-description');
  await page.getByTestId('ctrl-read-aloud').click();
  await expect(page.getByTestId('ctrl-read-aloud')).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(async () => (await speech(page)).spoken.length).toBe(1);
  expect((await speech(page)).spoken[0]).toContain((await caption.textContent())!);
  await page.getByTestId('ctrl-next').click();
  await expect.poll(async () => (await speech(page)).spoken.length).toBe(2);
  expect((await speech(page)).spoken[1]).toContain((await caption.textContent())!);
  await page.reload();
  await expect(page.getByTestId('ctrl-read-aloud')).toHaveAttribute('aria-pressed', 'true');
  expect((await speech(page)).spoken).toEqual([]);
  await page.getByTestId('ctrl-next').click();
  await expect.poll(async () => (await speech(page)).spoken.length).toBe(1);
  await page.getByTestId('ctrl-read-aloud').click();
  await expect(page.getByTestId('ctrl-read-aloud')).toHaveAttribute('aria-pressed', 'false');
  expect((await speech(page)).cancels).toBeGreaterThan(0);
});

test('Play waits for the voice to finish before moving on', async ({ page }) => {
  await fakeSpeech(page);
  await page.goto(lessonUrl('load-balancing'));
  const progress = page.getByTestId('step-progress');
  await page.getByTestId('ctrl-read-aloud').click();
  await page.getByTestId('ctrl-speed').selectOption('2');
  await page.getByTestId('ctrl-play').click();
  await page.waitForTimeout(5000);
  await expect(progress).toContainText('Step 1 of');
  await endSpeech(page);
  await expect(progress).toContainText('Step 2 of', { timeout: 2000 });
});

test('Play paces steps by reading time even with Read aloud off', async ({ page }) => {
  await fakeSpeech(page);
  await page.goto(lessonUrl('load-balancing'));
  const progress = page.getByTestId('step-progress');
  await page.getByTestId('ctrl-speed').selectOption('2');
  await page.getByTestId('ctrl-play').click();
  await expect(progress).toContainText('Step 2 of', { timeout: 8000 });
  await expect(progress).toContainText('Step 3 of', { timeout: 8000 });
  expect((await speech(page)).spoken).toEqual([]);
});

test('a saved "narration on" setting from an older version does not turn audio on', async ({ page }) => {
  await fakeSpeech(page);
  await page.addInitScript(() => localStorage.setItem('techvisual.narration', JSON.stringify({ on: true, rate: 1 })));
  await page.goto(lessonUrl('load-balancing'));
  await expect(page.getByTestId('step-description')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('techvisual.narration'))).toBeNull();
  await expect(page.getByTestId('ctrl-read-aloud')).toHaveAttribute('aria-pressed', 'false');
  await page.getByTestId('ctrl-next').click();
  expect((await speech(page)).spoken).toEqual([]);
});

test('navigating to another page cancels speech', async ({ page }) => {
  await fakeSpeech(page);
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
  await expect.poll(async () => (await speech(page)).cancels).toBeGreaterThan(sameDocument ? before : 0);
});

test('the caption sits above the diagram on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto(lessonUrl('open-a-website'));
  const caption = await page.getByTestId('step-description').boundingBox();
  const diagram = await page.getByTestId('diagram-viewport').first().boundingBox();
  expect(caption && diagram && caption.y < diagram.y).toBeTruthy();
});

test('workshop captions stay silent until opt-in, then follow the active learning step', async ({ page }) => {
  await fakeSpeech(page);
  await page.goto(lessonUrl('variables-types-memory'));
  const workshop = page.getByTestId('visual-workshop');
  await workshop.getByRole('button', { name: 'Run next line' }).click();
  expect((await speech(page)).spoken).toEqual([]);
  await workshop.getByRole('button', { name: 'Read this step aloud' }).click();
  await expect.poll(async () => (await speech(page)).spoken.at(-1)).toContain('computer keeps values');
  expect((await speech(page)).spoken.at(-1)).toMatch(/^A variable is .*computer keeps values/);
  await workshop.getByRole('button', { name: 'Pause narration' }).click();
  await workshop.getByRole('button', { name: 'Resume narration' }).click();
  expect((await speech(page)).pauses).toBe(1);
  expect((await speech(page)).resumes).toBe(1);
  await workshop.getByRole('button', { name: 'Continue to Predict' }).click();
  await expect.poll(async () => (await speech(page)).spoken.at(-1)).toContain('There are 2 open tickets');
  await workshop.getByRole('button', { name: 'Turn narration off' }).click();
  await workshop.getByRole('button', { name: '3', exact: true }).click();
  await workshop.getByRole('button', { name: 'Continue to Interact' }).click();
  expect((await speech(page)).spoken).toHaveLength(2);
});

test('the introduction is opt-in and explains the name before giving the example', async ({ page }) => {
  await fakeSpeech(page);
  await page.goto(lessonUrl('variables-types-memory'));
  const intro = page.locator('#lesson-intro');
  await expect(intro).toBeVisible();
  expect((await speech(page)).spoken).toEqual([]);
  await intro.getByRole('button', { name: 'Listen to the introduction' }).click();
  await expect.poll(async () => (await speech(page)).spoken.at(-1)).toMatch(/^What is a variable\? A variable is .*Two tickets/);
  expect((await speech(page)).spoken[0]).not.toContain('pending orders');
  await intro.getByRole('button', { name: 'Turn narration off' }).click();
});
