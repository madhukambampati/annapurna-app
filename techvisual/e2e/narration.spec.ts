import { expect, test, type Page } from '@playwright/test';
import { lessonUrl } from './urls';
import en from '../content/load-balancing/en.json' with { type: 'json' };

/**
 * A fake speech engine, so the test does not depend on the voices a machine
 * has. Speech "ends" only when the test calls window.__finishSpeech().
 */
async function fakeSpeech(page: Page, voices: { lang: string; name: string }[]) {
  await page.addInitScript((list) => {
    const w = window as unknown as Record<string, unknown>;
    const spoken: string[] = [];
    let current: { onend?: () => void } | null = null;
    w.__spoken = spoken;
    w.__finishSpeech = () => {
      const u = current;
      current = null;
      u?.onend?.();
    };
    class Utterance {
      text: string;
      voice: unknown = null;
      lang = '';
      rate = 1;
      onend?: () => void;
      onerror?: (e: { error: string }) => void;
      constructor(text: string) {
        this.text = text;
      }
    }
    const synth = {
      getVoices: () => list.map((v) => ({ ...v, localService: true, default: false, voiceURI: v.name })),
      speak(u: Utterance) {
        current = u;
        spoken.push(u.text);
      },
      cancel() {
        const u = current as Utterance | null;
        current = null;
        u?.onerror?.({ error: 'interrupted' });
      },
      addEventListener() {},
      removeEventListener() {},
    };
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: Utterance, configurable: true });
  }, voices);
}

const spoken = (page: Page) => page.evaluate(() => (window as unknown as { __spoken: string[] }).__spoken);
const finish = (page: Page) => page.evaluate(() => (window as unknown as { __finishSpeech: () => void }).__finishSpeech());

test('no narration controls when the device has no English voice', async ({ page }) => {
  await fakeSpeech(page, [{ lang: 'hi-IN', name: 'Hindi' }]);
  await page.goto(lessonUrl("load-balancing"));
  await expect(page.getByTestId('ctrl-play')).toBeVisible();
  await expect(page.getByTestId('ctrl-narration')).toHaveCount(0);
  await expect(page.getByTestId('listen-analogy')).toHaveCount(0);
});

test('Listen reads a section aloud and can be stopped', async ({ page }) => {
  await fakeSpeech(page, [{ lang: 'en-US', name: 'Fake US' }]);
  await page.goto(lessonUrl("load-balancing"));
  const listen = page.getByTestId('listen-analogy');
  await listen.click();
  await expect(listen).toHaveAttribute('aria-pressed', 'true');
  expect(await spoken(page)).toEqual([en.analogy.paragraphs.join(' ')]);
  await listen.click();
  await expect(listen).toHaveAttribute('aria-pressed', 'false');
});

test('narration speaks each step, autoplay waits for it, and the choice is remembered', async ({ page }) => {
  await fakeSpeech(page, [{ lang: 'en-GB', name: 'Fake UK' }]);
  await page.goto(lessonUrl("load-balancing"));
  const toggle = page.getByTestId('ctrl-narration');
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  // Nothing is spoken on page load.
  expect(await spoken(page)).toEqual([]);

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => spoken(page)).toEqual([en.strings['step.intro']]);

  await page.getByTestId('ctrl-play').click();
  // Still speaking step 1: autoplay must not move on, however long it takes.
  await page.waitForTimeout(3000);
  await expect(page.getByTestId('step-progress')).toContainText('1');
  await finish(page);
  await expect(page.getByTestId('step-progress')).toContainText('2');
  await expect.poll(async () => (await spoken(page)).length).toBe(2);

  await page.getByTestId('ctrl-play').click(); // pause
  await page.reload();
  await expect(page.getByTestId('ctrl-narration')).toHaveAttribute('aria-pressed', 'true');
  expect(await spoken(page)).toEqual([]);
  await page.getByTestId('ctrl-narration').click();
  await expect(page.getByTestId('ctrl-narration')).toHaveAttribute('aria-pressed', 'false');
});
