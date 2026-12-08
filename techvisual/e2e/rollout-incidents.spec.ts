import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalOverflow } from './helpers';

const fixtures = [
  {
    path: '/troubleshooting/crashloopbackoff',
    evidence: 'kubectl logs checkout-candidate --previous',
    symptom: 'required setting CHECKOUT_MODE is missing',
    cause: /application exits during its startup/,
    repair: /Restore the required application configuration/,
  },
  {
    path: '/troubleshooting/failed-readiness-probe',
    evidence: 'kubectl describe pod checkout-candidate',
    symptom: '/readyz returned 404',
    cause: /probe requests an endpoint/,
    repair: /application’s supported readiness path/,
  },
  {
    path: '/troubleshooting/pending-kubernetes-pod',
    evidence: 'kubectl describe pod checkout-candidate',
    symptom: 'Insufficient cpu',
    cause: /CPU request exceeds available/,
    repair: /Add simulated CPU headroom/,
  },
  {
    path: '/troubleshooting/imagepullbackoff',
    evidence: 'kubectl describe pod checkout-candidate',
    symptom: 'manifest unknown',
    cause: /image references a build tag/,
    repair: /validated image reference/,
  },
  {
    path: '/troubleshooting/kubernetes-service-unreachable',
    evidence: 'kubectl describe service checkout',
    symptom: 'Selector: app=payments',
    cause: /none of the checkout pods have/,
    repair: /Align the Service selector/,
  },
] as const;

for (const fixture of fixtures) {
  test(`collects evidence and verifies recovery at ${fixture.path}`, async ({ page }) => {
    await page.goto(fixture.path);
    const check = page.getByRole('button', { name: 'Check my diagnosis' });
    await page.getByRole('radio', { name: fixture.cause }).check();
    await expect(check).toBeDisabled();
    await page.getByRole('button', { name: 'kubectl get pods', exact: true }).click();
    await check.click();
    await expect(page.getByText('Collect the command output that confirms your diagnosis.')).toBeVisible();
    await page.getByRole('button', { name: fixture.evidence, exact: true }).click();
    await expect(page.getByRole('status', { name: 'Simulated command output' })).toContainText(fixture.symptom);
    await check.click();
    const apply = page.getByRole('button', { name: 'Apply intervention' });
    const verify = page.getByRole('button', { name: 'Verify rollout' });
    const serviceIncident = fixture.path.endsWith('kubernetes-service-unreachable');
    if (fixture.path.endsWith('crashloopbackoff') || serviceIncident) {
      await page.getByRole('radio', { name: /Roll back to the previous revision/ }).check();
      await apply.click();
      await verify.click();
      if (serviceIncident) {
        await expect(page.getByText(/Checkout still has zero ready endpoints/)).toBeVisible();
        await expect(page.getByText('0 ready checkout endpoints')).toBeVisible();
      } else {
        await expect(page.getByText(/Stable replicas are serving traffic/)).toBeVisible();
        await expect(page.getByText('2 ready checkout endpoints')).toBeVisible();
      }
    }
    await page.getByRole('radio', { name: fixture.repair }).check();
    await apply.click();
    await expect(page.getByText('3 ready checkout endpoints')).toHaveCount(0);
    await verify.click();
    await expect(page.getByText('3 ready checkout endpoints')).toBeVisible();
    await expect(page.getByText(/Candidate restored/)).toBeVisible();
    await page.getByRole('button', { name: /kubectl get endpointslices/ }).click();
    await expect(page.getByRole('status', { name: 'Simulated command output' })).toContainText(/checkout-candidate\s+true/);
    await expectNoHorizontalOverflow(page);
    await expectNoA11yViolations(page);
    await page.goto('/my-learning');
    await expect(page.locator(`a[href="${fixture.path}"]`)).toBeVisible();
  });
}

test('finds an incident by technology and multiple search terms', async ({ page }) => {
  await page.goto('/en');
  await page.getByRole('navigation').getByRole('link', { name: 'Production Troubleshooting' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Production Troubleshooting' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Technology', exact: true }).selectOption('kubernetes');
  await expect(page.getByRole('link', { name: 'Diagnose a flaky checkout test' })).toHaveCount(0);
  await page.getByRole('searchbox', { name: 'Search incidents' }).fill('probe readiness');
  await expect(page.getByRole('link', { name: 'Schedule a pending Kubernetes pod' })).toHaveCount(0);
  await expectNoA11yViolations(page);
  await expectNoHorizontalOverflow(page);
  await page.getByRole('link', { name: 'Troubleshoot a failed readiness probe' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Troubleshoot a failed readiness probe' })).toBeVisible();
});
