import { expect, test } from '@playwright/test';
import { lessonUrl } from './urls';
import en from '../content/rag/en.json' with { type: 'json' };
import { beginner } from '../src/lessons/rag/beginner';
import { diagram } from '../src/lessons/rag/diagram';
import { standardLessonTests } from './lesson-helpers';

const ID = 'rag';

standardLessonTests({
  id: ID,
  lang: 'en',
  content: en,
  diagram,
  beginner,
  interact: async (page) => {
    await page.getByTestId('rag-q-trip').check();
    await page.getByTestId('rag-update').click();
    await page.getByTestId('rag-ask').click();
  },
});

test.describe(`${ID} panels`, () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(lessonUrl(ID));
  });

  test('diagram indexes, retrieves, answers with a source, then shows a stale index and the no-RAG guess', async ({ page }) => {
    await page.getByTestId('view-technical').click();
    for (let i = 0; i < 8; i++) await page.getByTestId('ctrl-next').click();
    await expect(page.locator('[data-node="answer"] [data-note]')).toHaveText(en.strings['note.grounded']);
    await page.getByTestId('ctrl-next').click();
    await expect(page.locator('[data-node="answer"]')).toHaveAttribute('data-state', 'down');
    await expect(page.locator('[data-node="db"] [data-note]')).toHaveText(en.strings['tech.note.still18']);
    await page.getByTestId('ctrl-next').click();
    await expect(page.locator('[data-node="answer"]')).toHaveAttribute('data-state', 'degraded');
    await expect(page.locator('[data-node="answer"] [data-note]')).toHaveText(en.strings['note.guess']);
  });

  test('simulated data and answers are labelled as synthetic', async ({ page }) => {
    await expect(page.getByTestId('rag-synthetic')).toBeVisible();
    await expect(page.getByTestId('rag-break-synthetic')).toBeVisible();
  });

  test('experiment: top-k decides whether the whole answer is retrieved', async ({ page }) => {
    const status = page.getByTestId('rag-status');
    const ranking = page.getByTestId('rag-ranking');
    await expect(ranking.locator('li').first()).toHaveAttribute('data-chunk', 'leave');
    await expect(ranking.locator('[data-retrieved="true"]')).toHaveCount(3);
    await expect(status).toHaveAttribute('data-status', 'grounded');

    await page.getByTestId('rag-q-trip').check();
    await page.getByTestId('rag-k').fill('1');
    await expect(status).toHaveAttribute('data-status', 'partial');
    await page.getByTestId('rag-k').fill('2');
    await expect(status).toHaveAttribute('data-status', 'grounded');
    await expect(status).toHaveAttribute('data-irrelevant', '0');

    await page.getByTestId('rag-q-leave').check();
    await page.getByTestId('rag-k').fill('5');
    await expect(status).toHaveAttribute('data-irrelevant', '4');
    await expect(status).toContainText('irrelevant');
  });

  test('break it: no retrieval, stale index and missing document; strict mode refuses', async ({ page }) => {
    const status = page.getByTestId('rag-break-status');
    const answer = page.getByTestId('rag-answer');
    await page.getByTestId('rag-ask').click();
    await expect(status).toHaveAttribute('data-status', 'correct');
    await expect(answer).toContainText('18 days');

    await page.getByTestId('rag-update').click();
    await page.getByTestId('rag-ask').click();
    await expect(status).toHaveAttribute('data-status', 'stale');
    await page.getByTestId('rag-reindex').click();
    await page.getByTestId('rag-ask').click();
    await expect(status).toHaveAttribute('data-status', 'correct');
    await expect(answer).toContainText('24 days');

    await page.getByTestId('rag-on').uncheck();
    await page.getByTestId('rag-ask').click();
    await expect(status).toHaveAttribute('data-status', 'hallucinated');
    await expect(answer).toContainText('20 days');
    await page.getByTestId('rag-strict').check();
    await page.getByTestId('rag-ask').click();
    await expect(status).toHaveAttribute('data-status', 'refused');

    await page.getByTestId('rag-on').check();
    await page.getByTestId('rag-remove').click();
    await page.getByTestId('rag-ask').click();
    await expect(status).toHaveAttribute('data-status', 'refused');
    await expect(page.getByTestId('rag-break-stats')).toHaveAttribute('data-index', 'missing');
  });
});
