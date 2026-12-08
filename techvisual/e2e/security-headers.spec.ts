import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

/**
 * `vite preview` does not apply Cloudflare's `_headers`, so this test adds the
 * generated Content-Security-Policy to every document response and checks that
 * the app works with no CSP violations.
 */
const headers = readFileSync(new URL('../dist/_headers', import.meta.url), 'utf8');
const csp = headers.match(/Content-Security-Policy: (.+)/)?.[1];

const PAGES = ['/en', '/en/load-balancing', '/en/open-a-website', '/en/docker-image-vs-container', '/en/kubernetes-node-failure', '/en/api-testing', '/en/hashing',
  '/projects/checkout-browser-automation', '/assessments/checkout-release', '/career-paths/cloud',
  '/troubleshooting/kubernetes-node-outage', '/compare/terraform-vs-ansible', '/my-learning',
  '/troubleshooting/flaky-checkout-test', '/projects/qa-release-evidence', '/labs/canary-deployment',
  '/troubleshooting/crashloopbackoff', '/troubleshooting/failed-readiness-probe', '/troubleshooting/pending-kubernetes-pod',
  '/troubleshooting/imagepullbackoff', '/troubleshooting/kubernetes-service-unreachable'];

test.describe('Content-Security-Policy from _headers', () => {
  test.skip(({ isMobile }) => isMobile, 'runs once');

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
      // The inlined stylesheet applied (the page is not unstyled).
      await expect(page.locator('.site-header')).toHaveCSS('display', /flex|grid|block/);
      expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(247, 248, 251)');
      if (path.startsWith('/en/')) {
        await page.getByTestId('ctrl-next').click();
        await page.getByTestId('ctrl-play').click();
        await expect(page.getByTestId('experiment')).toBeVisible();
      }
      expect(await page.evaluate(() => (window as unknown as { __csp: string[] }).__csp)).toEqual([]);
    });
  }
});
