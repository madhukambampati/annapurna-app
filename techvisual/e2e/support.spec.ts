import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

test('optional support is available in both home languages and does not contact third parties', async ({ page, baseURL }) => {
  const external: string[] = [];
  await page.route('**/*', route => {
    if (new URL(route.request().url()).origin === new URL(baseURL!).origin) return route.continue();
    external.push(route.request().url());
    return route.abort();
  });
  await page.goto('/');
  const coffee = page.getByRole('link', { name: /Buy Me a Coffee/ });
  const checkCoffee = async () => {
    await expect(coffee).toHaveAttribute('href', 'https://buymeacoffee.com/madhubabu');
    await expect(coffee).toHaveAttribute('target', '_blank');
    await expect(coffee).toHaveAttribute('rel', 'noopener noreferrer');
    await expectNoHorizontalOverflow(page);
  };
  await checkCoffee();
  await page.getByTestId('home-language').click();
  await expect(page.locator('#support-title')).toHaveText('TechVisual కి మద్దతు ఇవ్వండి');
  await checkCoffee();
  await page.getByRole('link', { name: 'స్పాన్సర్ వివరాలు' }).click();
  await expect(page).toHaveURL(/\/sponsors$/);
  await checkCoffee();
  const contact = page.getByRole('link', { name: /Contact @madhubabuKM on X/ });
  await expect(contact).toHaveAttribute('href', 'https://x.com/madhubabuKM');
  await expect(contact).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(contact).toHaveAttribute('target', '_blank');
  await expect(page.getByTestId('no-sponsors')).toBeVisible();
  expect(external).toEqual([]);
});

test('sponsorship enquiry is copied only on request', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (text: string) => { document.documentElement.dataset.copied = text; } },
    });
  });
  await page.goto('/sponsors');
  const disclosure = page.getByText('Example sponsorship enquiry');
  await disclosure.press('Enter');
  const message = page.locator('.support-enquiry blockquote');
  await expect(message).toBeVisible();
  await expect(page.locator('html')).not.toHaveAttribute('data-copied');
  await page.getByRole('button', { name: 'Copy enquiry' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-copied', (await message.innerText()).trim());
  await expect(page.locator('.support-enquiry [role=status]')).toHaveText('Copied to clipboard.');
  await page.getByTestId('theme-toggle').click();
  await expect(message).toHaveCSS('transition-duration', '0s');
  await expectNoHorizontalOverflow(page);
  await expectNoA11yViolations(page);
  await expect(page).toHaveURL(/\/sponsors$/);
});

test('the enquiry text remains selectable without clipboard support', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(navigator, 'clipboard', { value: undefined }); });
  await page.goto('/sponsors');
  await page.getByText('Example sponsorship enquiry').click();
  await expect(page.locator('.support-enquiry blockquote')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Copy enquiry' })).toHaveCount(0);
});
