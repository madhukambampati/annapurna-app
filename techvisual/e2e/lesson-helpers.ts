import { expect, test, type Page } from '@playwright/test';
import { lessonUrl } from './urls';
import type { DiagramConfig } from '../src/engine/types';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

interface Content {
  title: string;
  metaDescription: string;
  _meta: { lastReviewed: string };
  interview: { question: string; answer: string }[];
  strings: Record<string, string>;
}

const SECTIONS = ['analogy', 'explanation', 'diagram', 'experiment', 'breakIt', 'interview'];

// Check actual glyph bounds, including the separate lines of a wrapped label.
// A parent <text> and its own <tspan>s would always overlap.
async function expectSeparateLabels(page: Page) {
  const overlap = await page.locator('#diagram svg.diagram').evaluate(async svg => {
    await document.fonts.ready;
    const lines = Array.from(svg.querySelectorAll('text:not(:has(tspan)), tspan'), el => ({
      text: el.textContent, rect: el.getBoundingClientRect(),
    }));
    for (const [i, a] of lines.entries()) {
      for (const b of lines.slice(i + 1)) {
        const x = Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left);
        const y = Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top);
        if (x > 0 && y > 0) return [a.text, b.text];
      }
    }
    return null;
  });
  expect(overlap, 'Diagram labels must not overlap').toBeNull();
}

/**
 * Checks every lesson must pass in one language: structure, SEO tags, the
 * full animation timeline, interview prep, layout and accessibility.
 * `interact` runs before the accessibility scan so panels are checked in a
 * changed state too.
 */
export function standardLessonTests(opts: {
  id: string;
  lang: 'en' | 'te';
  content: Content;
  diagram: DiagramConfig;
  /** Simple view, when the lesson has one (it is then shown first). */
  beginner?: DiagramConfig;
  interact?: (page: Page) => Promise<void>;
}) {
  const { id, lang, content: c, diagram } = opts;

  test.describe(`${id} standard checks (${lang})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(lessonUrl(id));
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(c.title);
    });

    test('has all sections, last-reviewed date and SEO tags', async ({ page }) => {
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      for (const s of SECTIONS) await expect(page.locator(`section#${s}`)).toBeVisible();
      await expect(page.locator('.last-reviewed')).toHaveAttribute('data-reviewed', c._meta.lastReviewed);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', c.metaDescription);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
      await expect(page.locator('.simulation-note')).toHaveCount(3);
    });

    if (opts.beginner) {
      const b = opts.beginner;
      test('simple view is shown first and steps through with explanations', async ({ page }) => {
        await expect(page.getByTestId('view-beginner')).toHaveAttribute('aria-pressed', 'true');
        await expect(page.getByTestId('view-intro')).toHaveText(c.strings[b.introKey!]!);
        const desc = page.getByTestId('step-description');
        for (let i = 0; i < b.steps.length; i++) {
          if (i > 0) await page.getByTestId('ctrl-next').click();
          await expect(desc).toHaveText(c.strings[b.steps[i]!.descriptionKey]!);
          await expectSeparateLabels(page);
          if (b.steps[i]!.whyKey) await expect(page.getByTestId('step-why')).toHaveText(c.strings[b.steps[i]!.whyKey!]!);
        }
        await expect(page.getByTestId('ctrl-next')).toBeDisabled();
      });
    }

    test('animation steps forward through every step, back and restart', async ({ page }) => {
      if (opts.beginner) {
        await page.getByTestId('view-technical').click();
        await expect(page.getByTestId('view-technical')).toHaveAttribute('aria-pressed', 'true');
      }
      await expect(page.getByTestId('step-facts')).toBeVisible();
      const desc = page.getByTestId('step-description');
      const steps = diagram.steps;
      for (let i = 0; i < steps.length; i++) {
        if (i > 0) await page.getByTestId('ctrl-next').click();
        await expect(desc).toHaveText(c.strings[steps[i]!.descriptionKey]!);
        await expectSeparateLabels(page);
      }
      await expect(page.getByTestId('ctrl-next')).toBeDisabled();
      await page.getByTestId('ctrl-prev').click();
      await expect(desc).toHaveText(c.strings[steps[steps.length - 2]!.descriptionKey]!);
      await page.getByTestId('ctrl-restart').click();
      await expect(desc).toHaveText(c.strings[steps[0]!.descriptionKey]!);
      // Play holds each step for its reading time (D-020), so allow for a long caption at 2x.
      await page.getByTestId('ctrl-speed').selectOption('2');
      await page.getByTestId('ctrl-play').click();
      await expect(desc).toHaveText(c.strings[steps[1]!.descriptionKey]!, { timeout: 15000 });
      await page.getByTestId('ctrl-play').click();
      await expect(page.getByTestId('ctrl-play')).toHaveAttribute('data-playing', 'false');
    });

    test('interview prep has five expandable answers', async ({ page }) => {
      const items = page.getByTestId('interview-item');
      await expect(items).toHaveCount(5);
      const last = items.last();
      await expect(last.locator('.interview__answer')).toBeHidden();
      await page.getByText('Show interview questions', { exact: true }).click();
      await last.locator('summary').click();
      await expect(last.locator('.interview__answer')).toHaveText(c.interview[4]!.answer);
    });

    test('fits the screen and has no accessibility violations', async ({ page }) => {
      await expectNoHorizontalOverflow(page);
      await opts.interact?.(page);
      await page.getByText('Show interview questions', { exact: true }).click();
      await page.getByTestId('interview-item').first().locator('summary').click();
      await expectNoHorizontalOverflow(page);
      await expectNoA11yViolations(page);
    });
  });
}
