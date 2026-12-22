import { expect, test } from '@playwright/test';
import { isProductionBuild } from '../scripts/site-url.mjs';
import { LESSONS } from '../src/lessons/registry';
import { LANGUAGE_COURSES, MODULE_COUNT } from '../src/programming/catalogue';
import { lessonUrl } from './urls';

const LESSON_PAGES = LESSONS.map((l) => lessonUrl(l.id));
const PROGRAMMING_PAGES = ['/programming', ...LANGUAGE_COURSES.map(course => '/programming/' + course.id)];
const PAGES = ['/', '/learn', ...PROGRAMMING_PAGES, '/career-paths', '/career-paths/devops', '/learn/kubernetes', ...LESSON_PAGES];
const publicDirective = isProductionBuild() ? 'index,follow' : 'noindex';

test.describe('prerendered HTML (what crawlers and link previews see without JavaScript)', () => {
  test.skip(({ isMobile }) => isMobile, 'HTTP-level checks run once');

  for (const path of PAGES) {
    test(`${path} has its own head tags`, async ({ request }) => {
      const res = await request.get(path);
      expect(res.status()).toBe(200);
      const html = await res.text();
      expect(html).toContain('<html lang="en"');
      expect(html).toMatch(/<title>[^<]*TechVisual[^<]*<\/title>/);
      expect(html.match(/name="description"/g)).toHaveLength(1);
      expect(html.match(/name="robots" content="[^"]+"/g)).toEqual([`name="robots" content="${publicDirective}"`]);
      const canonical = path === '/' ? /rel="canonical" href="https:\/\/[^"/]+\/"/ : new RegExp(`rel="canonical" href="https://[^"]+${path}"`);
      expect(html).toMatch(canonical);
      expect(html).not.toContain('hreflang=');
      const og = html.match(/property="og:image" content="https:\/\/[^/"]+(\/og\/[^"]+\.jpg)"/);
      expect(og).not.toBeNull();
      const img = await request.get(og![1]!);
      expect(img.status()).toBe(200);
      expect(img.headers()['content-type']).toBe('image/jpeg');
      expect(html).toContain('<noscript><main class="noscript">');
    });
  }

  test('sitemap lists public pages only and robots points to it', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap.match(/<url>/g)).toHaveLength(388 + 1 + 50 + 10 + 12 + 10);
    for (const p of PAGES.filter((x) => x !== '/')) expect(sitemap).toContain(`${p}</loc>`);
    for (const path of ['/engine-preview', '/search', '/help', '/my-learning']) {
      expect(sitemap).not.toContain(`${path}</loc>`);
      const html = await (await request.get(path)).text();
      expect(html).toContain('name="robots" content="noindex"');
      expect(html).not.toContain('rel="canonical"');
    }
    expect(sitemap).not.toContain('/en/');
    expect(await (await request.get('/robots.txt')).text()).toMatch(/Sitemap: https:\/\/\S+\/sitemap\.xml/);
  });

  test('lesson pages carry breadcrumb structured data', async ({ request }) => {
    const html = await (await request.get('/learn/kubernetes/self-healing')).text();
    const ld = html.match(/<script data-managed type="application\/ld\+json">([^<]+)<\/script>/);
    expect(ld).not.toBeNull();
    expect(JSON.parse(ld![1]!.replace(/\\u003c/g, '<'))['@type']).toBe('BreadcrumbList');
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('a lesson still shows its title, analogy and explanation', async ({ page }) => {
    await page.goto('/learn/kubernetes/self-healing');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('What happens when a Kubernetes node fails?');
    await expect(page.getByRole('heading', { name: 'How it works' })).toBeVisible();
    await expect(page.locator('main.noscript p').last()).toContainText('JavaScript');
  });

  test('a learner can read a course and check a prediction without scripts', async ({ page }) => {
    await page.goto('/');
    await page.locator('main.noscript a[href="/programming"]').click();
    await page.locator('main.noscript a[href="/programming/rust"]').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Rust foundations');
    await expect(page.locator('main.noscript pre code')).toHaveCount(MODULE_COUNT);
    const check = page.locator('main.noscript details').first();
    await check.locator('summary').click();
    await expect(check.locator('p').first()).toBeVisible();
  });

  test('the home page links to every lesson', async ({ page }) => {
    await page.goto('/');
    for (const url of LESSON_PAGES) await expect(page.locator(`a[href="${url}"]`).first()).toBeVisible();
  });
});

test('after the app starts, head tags are replaced, not duplicated', async ({ page }) => {
  await page.goto(lessonUrl('load-balancing'));
  await expect(page.getByTestId('experiment')).toBeVisible();
  await page.goto('/learn/testing');
  await page.locator('[data-testid="lesson-card-api-testing"] a').click();
  await expect(page).toHaveURL(/\/learn\/testing\/api-testing$/);
  await expect(page.locator('meta[name="description"]')).toHaveCount(1);
  await expect(page.locator('meta[name="robots"]')).toHaveCount(1);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/learn\/testing\/api-testing$/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/og\/api-testing-en\.jpg$/);
  await page.locator('a[href="/learn"]:visible').first().click();
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/learn$/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
});

test('lesson cards show saved progress, migrated from the old format', async ({ page }) => {
  await page.addInitScript(() => {
    const all = ['analogy', 'explanation', 'diagram', 'experiment', 'breakIt', 'interview'];
    localStorage.setItem('techvisual.progress.v1', JSON.stringify({ 'api-testing': { sections: all }, 'load-balancing': { sections: ['analogy', 'explanation'] } }));
  });
  await page.goto('/learn/testing');
  await expect(page.locator('[data-testid="lesson-card-api-testing"]').getByTestId('lesson-progress')).toHaveAttribute('data-done', '6');
  await page.goto('/learn/system-design');
  await expect(page.locator('[data-testid="lesson-card-load-balancing"]').getByTestId('lesson-progress')).toHaveAttribute('data-done', '2');
});

test('lesson cards survive corrupt storage', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('techvisual.progress.v2', '{not json'));
  await page.goto('/learn/system-design');
  await expect(page.locator('[data-testid="lesson-card-load-balancing"]').getByTestId('lesson-progress')).toHaveAttribute('data-done', '0');
});
