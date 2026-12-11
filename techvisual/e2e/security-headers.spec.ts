import { readFileSync } from 'node:fs';
import { lessonUrl } from './urls';
import { expect, test } from '@playwright/test';

/**
 * `vite preview` does not apply Cloudflare's `_headers`, so this test adds the
 * generated Content-Security-Policy to every document response and checks that
 * the app works with no CSP violations.
 */
const headers = readFileSync(new URL('../dist/_headers', import.meta.url), 'utf8');
const csp = headers.match(/Content-Security-Policy: (.+)/)?.[1];

const PAGES = ['/', '/career-paths/devops', '/learn', '/labs/kubernetes-cluster', '/troubleshooting/crashloopbackoff', ...['load-balancing', 'open-a-website', 'docker-image-vs-container', 'kubernetes-node-failure', 'api-testing', 'hashing', 'rag'].map(lessonUrl)];

test.describe('Content-Security-Policy from _headers', () => {
  test.skip(({ isMobile }) => isMobile, 'runs once');
  test.use({ colorScheme: 'light' });

  test.beforeEach(async ({ page }) => {
    expect(csp).toBeTruthy();
    await page.route('**/*', async (route) => {
      if (route.request().resourceType() !== 'document') return route.continue();
      const response = await route.fetch();
      await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': csp! } });
    });
    await page.addInitScript(() => {
      (window as unknown as { __csp: string[] }).__csp = [];
      document.addEventListener('securitypolicyviolation', (e) =>
        (window as unknown as { __csp: string[] }).__csp.push(`${e.violatedDirective} ${e.blockedURI}`),
      );
    });
  });

  for (const path of PAGES) {
    test(`${path} works with no violations`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      // Assert the light and dark handoff backgrounds so blocked CSS cannot silently pass.
      await expect(page.locator('.site-header')).toHaveCSS('display', /flex|grid|block/);
      await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(244, 247, 251)');
      await page.getByTestId('theme-toggle').click();
      await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(11, 18, 32)');
      await page.getByTestId('theme-toggle').click();
      await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(244, 247, 251)');
      if (path.startsWith('/learn/') && path.split('/').length > 3) {
        await page.getByTestId('ctrl-next').click();
        await page.getByTestId('ctrl-play').click();
        await expect(page.getByTestId('experiment')).toBeVisible();
      }
      expect(await page.evaluate(() => (window as unknown as { __csp: string[] }).__csp)).toEqual([]);
    });
  }
});
