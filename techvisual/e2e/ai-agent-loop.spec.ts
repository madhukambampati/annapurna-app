import { expect, test } from '@playwright/test';
import { lessonUrl } from './urls';
import en from '../content/ai-agent-loop/en.json' with { type: 'json' };
import { beginner } from '../src/lessons/ai-agent-loop/beginner';
import { diagram } from '../src/lessons/ai-agent-loop/diagram';
import { standardLessonTests } from './lesson-helpers';

const ID = 'ai-agent-loop';

standardLessonTests({
  id: ID,
  lang: 'en',
  content: en,
  diagram,
  beginner,
  interact: async (page) => {
    await page.getByTestId('agent-tool-calendar').uncheck();
    await page.getByTestId('agent-weather').click();
    await page.getByTestId('agent-run').click();
  },
});

test.describe(`${ID} panels`, () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(lessonUrl(ID));
  });

  test('diagram calls two tools before answering', async ({ page }) => {
    await page.getByTestId('view-technical').click();
    for (let i = 0; i < 3; i++) await page.getByTestId('ctrl-next').click();
    await expect(page.locator('[data-node="weather"] [data-note]')).toHaveText(en.strings['note.weatherResult']);
    for (let i = 0; i < 3; i++) await page.getByTestId('ctrl-next').click();
    await expect(page.locator('[data-node="user"] [data-note]')).toHaveText(en.strings['note.answer']);
    await expect(page.locator('[data-node="agent"]')).toHaveAttribute('data-state', 'degraded');
  });

  test('experiment: tools and step budget decide how the run ends', async ({ page }) => {
    const status = page.getByTestId('agent-status');
    const trace = page.getByTestId('agent-trace');
    await expect(status).toHaveAttribute('data-status', 'done');
    await expect(trace.locator('li')).toHaveCount(3);
    await expect(page.getByTestId('agent-stats')).toHaveAttribute('data-model-calls', '3');

    await page.getByTestId('agent-tool-calendar').uncheck();
    await expect(status).toHaveAttribute('data-status', 'missingTool');
    await expect(trace.locator('li').last()).toHaveAttribute('data-kind', 'missing');
    await page.getByTestId('agent-tool-calendar').check();

    await page.getByTestId('agent-task-email').check();
    await expect(page.getByTestId('agent-stats')).toHaveAttribute('data-tool-calls', '3');
    await page.getByTestId('agent-max-steps').fill('3');
    await expect(status).toHaveAttribute('data-status', 'stepLimit');
    await expect(trace.locator('li').last()).toHaveAttribute('data-kind', 'limit');
  });

  test('break it: runaway loop and prompt injection, then the guardrails', async ({ page }) => {
    const status = page.getByTestId('agent-break-status');
    const stats = page.getByTestId('agent-break-stats');
    await page.getByTestId('agent-run').click();
    await expect(status).toHaveAttribute('data-status', 'done');

    await page.getByTestId('agent-weather').click();
    await expect(stats).toHaveAttribute('data-weather', 'down');
    await page.getByTestId('agent-run').click();
    await expect(status).toHaveAttribute('data-status', 'runaway');
    await expect(stats).toHaveAttribute('data-total', '28');
    await page.getByTestId('agent-limit').check();
    await page.getByTestId('agent-run').click();
    await expect(status).toHaveAttribute('data-status', 'stopped');

    await page.getByTestId('agent-inject').click();
    await expect(status).toHaveAttribute('data-status', 'injected');
    await page.getByTestId('agent-approval').check();
    await page.getByTestId('agent-inject').click();
    await expect(status).toHaveAttribute('data-status', 'blocked');
    await expect(page.getByTestId('agent-log').locator('li').last()).toHaveAttribute('data-type', 'blocked');
  });
});
