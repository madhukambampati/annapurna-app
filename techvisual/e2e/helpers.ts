import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

/** Fail on any WCAG 2.1 A/AA violation. */
export async function expectNoA11yViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  // Heading order is a best-practice rule, not WCAG, but skipped levels confuse screen-reader navigation (QA TV-012).
  const headings = await new AxeBuilder({ page }).withRules(['heading-order']).analyze();
  const summary = [...results.violations, ...headings.violations].map((v) => `${v.id}: ${v.help} (${v.nodes.length})`);
  expect(summary).toEqual([]);
}

/** No horizontal scrolling of the page itself at the current viewport. */
export async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
}

/** URL of a lesson by id (lessons moved from /en/<id> to /learn/<topic>/<slug>). */
export { lessonUrl } from './urls';
