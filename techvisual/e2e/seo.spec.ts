import { expect, test } from '@playwright/test';
import { PUBLISHED_LANGUAGES } from '../src/i18n/languages';
import { LEARNING_PAGES } from '../src/learning/catalogue';
import { LESSONS } from '../src/lessons/registry';

const LESSON_IDS = LESSONS.filter((l) => l.status === 'published').map((l) => l.id);
const PAGES = [
  ...PUBLISHED_LANGUAGES.flatMap((lang) => [`/${lang}`, ...LESSON_IDS.map((id) => `/${lang}/${id}`)]),
  LEARNING_PAGES.careers.path, LEARNING_PAGES.qa.path, LEARNING_PAGES.incident.path, LEARNING_PAGES.project.path,
];

test.describe('prerendered HTML (what crawlers and link previews see without JavaScript)', () => {
  test.skip(({ isMobile }) => isMobile, 'HTTP-level checks run once');

  for (const path of PAGES) {
    test(`${path} has its own head tags`, async ({ request }) => {
      const res = await request.get(path);
      expect(res.status()).toBe(200);
      const html = await res.text();
      const lang = path.startsWith('/te') ? 'te' : 'en';
      expect(html).toContain(`<html lang="${lang}">`);
      expect(html).toMatch(/<title>[^<]*TechVisual[^<]*<\/title>/);
      expect(html.match(/name="description"/g)).toHaveLength(1);
      expect(html).toContain('name="robots" content="index,follow"');
      expect(html).toMatch(new RegExp(`rel="canonical" href="https://[^"]+${path}"`));
      // One language: no hreflang alternates. Two or more: an x-default as well.
      if (PUBLISHED_LANGUAGES.length > 1) expect(html).toContain('hreflang="x-default"');
      else expect(html).not.toContain('hreflang=');
      const og = html.match(/property="og:image" content="https:\/\/[^/"]+(\/og\/[^"]+\.jpg)"/);
      expect(og).not.toBeNull();
      const img = await request.get(og![1]!);
      expect(img.status()).toBe(200);
      expect(img.headers()['content-type']).toBe('image/jpeg');
      expect(html).toContain('<noscript><main class="noscript">');
    });
  }

  test('sitemap lists every page; robots points to it; fallback is noindex', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap.match(/<url>/g)).toHaveLength(PAGES.length);
    for (const p of PAGES) expect(sitemap).toContain(`${p}</loc>`);
    expect(sitemap).not.toContain('engine-preview');
    expect(await (await request.get('/robots.txt')).text()).toMatch(/Sitemap: https:\/\/\S+\/sitemap\.xml/);
    const fallback = await (await request.get('/en/engine-preview')).text();
    expect(fallback).toContain('name="robots" content="noindex,follow"');
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('a lesson still shows its title, analogy and explanation', async ({ page }) => {
    await page.goto('/en/kubernetes-node-failure');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kubernetes node failure');
    await expect(page.getByRole('heading', { name: 'How it works' })).toBeVisible();
    await expect(page.locator('main.noscript p').last()).toContainText('JavaScript');
  });

  test('the home page links to every lesson', async ({ page }) => {
    await page.goto('/en');
    for (const id of LESSON_IDS) await expect(page.locator(`a[href="/en/${id}"]`)).toBeVisible();
  });
});

test('after the app starts, head tags are replaced, not duplicated', async ({ page }) => {
  await page.goto('/en/load-balancing');
  await expect(page.getByTestId('experiment')).toBeVisible();
  await page.getByRole('link', { name: /All lessons/ }).click();
  await page.locator('[data-lesson="api-testing"] a').click();
  await expect(page).toHaveURL(/\/en\/api-testing$/);
  await expect(page.locator('meta[name="description"]')).toHaveCount(1);
  await expect(page.locator('meta[name="robots"]')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/en\/api-testing$/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/og\/api-testing-en\.jpg$/);
  await page.getByRole('link', { name: /TechVisual/ }).first().click();
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/en$/);
});

test('home page shows saved progress per lesson', async ({ page }) => {
  await page.addInitScript(() => {
    const all = ['analogy', 'explanation', 'diagram', 'experiment', 'breakIt', 'interview'];
    localStorage.setItem(
      'techvisual.progress.v1',
      JSON.stringify({ 'load-balancing': { sections: all }, 'api-testing': { sections: ['analogy', 'explanation'] } }),
    );
  });
  await page.goto('/en');
  const progress = (id: string) => page.locator(`[data-lesson="${id}"]`).getByTestId('lesson-progress');
  await expect(progress('load-balancing')).toHaveAttribute('data-done', '6');
  await expect(progress('load-balancing')).toContainText('Completed');
  await expect(progress('api-testing')).toContainText('2 of 6');
  await expect(progress('open-a-website')).toContainText('Not started');
});

test('home page survives corrupt or blocked storage', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('techvisual.progress.v1', '{not json'));
  await page.goto('/en');
  await expect(page.locator('[data-lesson="load-balancing"]').getByTestId('lesson-progress')).toContainText('Not started');
});
