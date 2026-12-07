import { expect, test } from '@playwright/test';
import { lessonUrl } from './urls';
import { PUBLISHED_LANGUAGES } from '../src/i18n/languages';
import en from '../content/open-a-website/en.json' with { type: 'json' };
import te from '../content/open-a-website/te.json' with { type: 'json' };
import { beginner } from '../src/lessons/open-a-website/beginner';
import { diagram } from '../src/lessons/open-a-website/diagram';
import { standardLessonTests } from './lesson-helpers';

const CONTENT = { en, te } as const;

for (const lang of PUBLISHED_LANGUAGES) {
  const c = CONTENT[lang];

  standardLessonTests({
    id: 'open-a-website',
    lang,
    content: c,
    diagram,
    beginner,
    interact: async (page) => {
      await page.getByTestId('fault-serverDown').check();
      await page.getByTestId('break-load').click();
    },
  });

  test.describe(`open-a-website panels (${lang})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(lessonUrl("open-a-website"));
    });

    test('experiment updates the timing live', async ({ page }) => {
      const total = page.getByTestId('exp-total');
      // Defaults: 50 ms RTT, 100 ms server, full lookup, TLS 1.3 => 5 round trips + 100 ms.
      await expect(total).toHaveAttribute('data-ms', '350');
      await page.getByTestId('web-dns-browser').check();
      await expect(total).toHaveAttribute('data-ms', '250');
      await page.getByTestId('web-tls-tls12').check();
      await expect(total).toHaveAttribute('data-ms', '300');
      await page.getByTestId('exp-rtt').fill('100');
      await expect(total).toHaveAttribute('data-ms', '500');
      await expect(page.locator('[data-phase="dns"]')).toHaveAttribute('data-ms', '0');
    });

    test('break: failures show where loading stops, and fixes recover', async ({ page }) => {
      const result = page.getByTestId('break-result');
      await page.getByTestId('break-load').click();
      await expect(result).toHaveAttribute('data-outcome', 'loaded');

      await page.getByTestId('fault-primaryResolverDown').check();
      await page.getByTestId('break-load').click();
      await expect(result).toHaveAttribute('data-outcome', 'loadedSlowly');
      await expect(result.locator('[data-stage="dns"]')).toHaveAttribute('data-status', 'recovered');

      await page.getByTestId('fault-backupResolver').uncheck();
      await page.getByTestId('break-load').click();
      await expect(result).toHaveAttribute('data-outcome', 'dnsError');
      await expect(result.locator('[data-stage="tcp"]')).toHaveAttribute('data-status', 'skipped');
      await expect(result).toContainText(c.strings['break.outcome.dnsError.title']);

      await page.getByTestId('fault-cachedAddress').check();
      await page.getByTestId('break-load').click();
      await expect(result).toHaveAttribute('data-outcome', 'loaded');

      await page.getByTestId('fault-certificateExpired').check();
      await page.getByTestId('break-load').click();
      await expect(result).toHaveAttribute('data-outcome', 'certificateError');
      await expect(result.locator('[data-stage="tls"]')).toHaveAttribute('data-status', 'failed');

      await page.getByTestId('break-fix').click();
      await page.getByTestId('break-load').click();
      await expect(result).toHaveAttribute('data-outcome', 'loaded');
      await expect(page.getByTestId('break-log').locator('li')).toHaveCount(6);
    });
  });
}
