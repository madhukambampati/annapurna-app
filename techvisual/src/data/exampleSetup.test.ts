import { describe, expect, it } from 'vitest';
import { LESSONS } from '../lessons/registry';
import { exampleSetup } from './exampleSetup';

const entries = Object.entries(exampleSetup);
const playwrightLessons = [
  'api-testing', 'defect-lifecycle', 'flaky-tests', 'http-methods-status-codes',
  'playwright-page-objects', 'test-design-techniques', 'web-accessibility-testing',
];

describe('first local example guides', () => {
  it('covers the tool lessons and all Playwright examples', () => {
    const ids = Object.keys(exampleSetup);
    expect(ids).toEqual(expect.arrayContaining([
      ...playwrightLessons, 'selenium', 'cypress', 'jenkins', 'power-bi',
      'spark', 'data-lakes-warehouses', 'open-a-website', 'api-auth',
      'network-troubleshooting', 'llm-inference-serving', 'services-ingress',
    ]));
    expect(new Set(entries.map(([, guide]) => guide?.steps[0])).size).toBe(ids.length);
  });

  it.each(entries)('%s points to a real lesson, starts in the browser and leaves all execution local', (id, setup) => {
    expect(LESSONS.some(lesson => lesson.id === id)).toBe(true);
    expect(setup?.steps[0]).toMatch(/^In this lesson,/);
    expect(setup?.steps.length).toBeGreaterThan(2);
    expect(setup?.expected).toBeTruthy();
    expect(setup?.recovery).toBeTruthy();
    expect(setup?.source).toMatch(/^https:\/\/(playwright\.dev|docs\.cypress\.io|www\.selenium\.dev|curl\.se|spark\.apache\.org|www\.jenkins\.io|learn\.microsoft\.com)\//);
    expect(setup?.code).toBeTruthy();
    expect(setup?.code).not.toMatch(/https?:\/\/(?!127\.0\.0\.1:)|0\.0\.0\.0|TEST_TOKEN|TEST_PASSWORD|s3:\/\//);
    for (const cmd of setup?.steps ?? []) {
      if (cmd.includes('curl -i')) expect(cmd).toContain('curl -i http://127.0.0.1:8765/');
    }
  });

  it.each(playwrightLessons)('%s supplies the imports and an independent Playwright test', id => {
    const { code, steps } = exampleSetup[id]!;
    expect(code).toMatch(/^import .*@playwright\/test/);
    expect(code).toContain("test('");
    expect(code).toContain('expect(');
    expect(steps.join(' ')).toContain('npx playwright test first.spec.ts');
    if (code?.includes('page.setContent')) {
      expect(steps.join(' ')).toContain('npx playwright install chromium');
    } else {
      expect(steps.join(' ')).toContain(".listen(8765,'127.0.0.1',()=>console.log('Ready'))");
      expect(code).toContain('http://127.0.0.1:8765/');
    }
  });

  it('includes the sample markup and the relevant checks for each checkout tool', () => {
    expect(exampleSetup.selenium?.code).toContain('EC.element_to_be_clickable');
    expect(exampleSetup.selenium?.code).toContain('driver.quit()');
    expect(exampleSetup.cypress?.steps.join(' ')).toContain('data-cy="receipt"');
    expect(exampleSetup.cypress?.code?.match(/\.click\(\)/g)).toHaveLength(1);
    expect(exampleSetup.cypress?.code).toContain("and('contain.text', 'Order 17')");
    expect(exampleSetup['web-accessibility-testing']?.steps.join(' ')).toContain('@axe-core/playwright');
  });

  it('keeps Spark local and the worked reporting numbers consistent', () => {
    for (const id of ['spark', 'data-lakes-warehouses']) {
      const code = exampleSetup[id]?.code;
      expect(code).toContain('master("local[2]")');
      expect(code).toContain('spark.stop()');
    }
    expect(exampleSetup.spark?.expected).toContain('A 7 and B 2');
    expect(exampleSetup['power-bi']?.code).toBe('Revenue = SUM(Sales[Amount])');
    expect(exampleSetup['power-bi']?.expected).toMatch(/60.*30.*90/);
  });
});
