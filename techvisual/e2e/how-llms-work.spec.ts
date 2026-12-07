import { expect, test } from '@playwright/test';
import { lessonUrl } from './urls';
import en from '../content/how-llms-work/en.json' with { type: 'json' };
import { beginner } from '../src/lessons/how-llms-work/beginner';
import { diagram } from '../src/lessons/how-llms-work/diagram';
import { standardLessonTests } from './lesson-helpers';

// AI lessons were written while the site is English-only, so there is no Telugu file yet.
const ID = 'how-llms-work';

standardLessonTests({
  id: ID,
  lang: 'en',
  content: en,
  diagram,
  beginner,
  interact: async (page) => {
    await page.getByTestId('llm-temperature').fill('15');
    await page.getByTestId('llm-send').click();
  },
});

test.describe(`${ID} panels`, () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(lessonUrl(ID));
  });

  test('diagram goes round the loop and stops at the end token', async ({ page }) => {
    await page.getByTestId('view-technical').click();
    for (let i = 0; i < 3; i++) await page.getByTestId('ctrl-next').click();
    await expect(page.locator('[data-node="probs"] [data-note]')).toHaveText(en.strings['note.odds']);
    for (let i = 0; i < 4; i++) await page.getByTestId('ctrl-next').click();
    await expect(page.locator('[data-node="output"] [data-note]')).toHaveText(en.strings['note.final']);
    await expect(page.locator('[data-node="model"]')).toHaveAttribute('data-state', 'degraded');
  });

  test('experiment: temperature 0 is greedy, high temperature is chaotic', async ({ page }) => {
    const status = page.getByTestId('llm-status');
    const replies = page.getByTestId('llm-replies');
    await expect(status).toHaveAttribute('data-status', 'focused');
    await expect(replies).toHaveAttribute('data-distinct', '3');

    await page.getByTestId('llm-temperature').fill('0');
    await expect(status).toHaveAttribute('data-status', 'greedy');
    await expect(replies).toHaveAttribute('data-distinct', '1');
    await expect(page.locator('[data-token="blue"]')).toHaveAttribute('data-prob', '1.000');

    await page.getByTestId('llm-temperature').fill('20');
    await expect(status).toHaveAttribute('data-status', 'chaotic');
    await expect(replies).toHaveAttribute('data-distinct', '6');
    await expect(page.locator('[data-token="blue"]')).toHaveAttribute('data-prob', '0.359');

    const before = await replies.textContent();
    await page.getByTestId('llm-again').click();
    await expect(replies).not.toHaveText(before!);
  });

  test('break it: a tiny window forgets the name; a summary or bigger window keeps it', async ({ page }) => {
    const status = page.getByTestId('llm-break-status');
    await page.getByTestId('llm-ask').click();
    await expect(status).toHaveAttribute('data-status', 'remembered');

    await page.getByTestId('llm-send').click();
    await expect(page.getByTestId('llm-meter')).toHaveAttribute('data-dropped', '1');
    await expect(page.getByTestId('llm-chat').locator('[data-in-window="false"]')).toContainText('Asha');
    await page.getByTestId('llm-ask').click();
    await expect(status).toHaveAttribute('data-status', 'forgot');
    await expect(page.getByTestId('llm-log').locator('li').last()).toHaveAttribute('data-type', 'forgot');

    await page.getByTestId('llm-summarise').check();
    await expect(page.getByTestId('llm-chat').locator('[data-role="summary"]')).toContainText('Asha');
    await page.getByTestId('llm-ask').click();
    await expect(status).toHaveAttribute('data-status', 'remembered');

    await page.getByTestId('llm-summarise').uncheck();
    await page.getByTestId('llm-window-large').check();
    await expect(page.getByTestId('llm-meter')).toHaveAttribute('data-dropped', '0');
  });
});
