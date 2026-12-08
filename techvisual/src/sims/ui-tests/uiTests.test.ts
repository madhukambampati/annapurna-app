import { describe, expect, it } from 'vitest';
import { script } from '../shared/labSim';
import { parseLocator, UI_SIM } from './uiTests';

const run = (lines: string[]) => script(UI_SIM, lines);
const ROLE = `edit checkout.spec.ts locator "getByRole('button', { name: 'Place order' })"`;

describe('ui automation simulation', () => {
  it('parses common locator styles', () => {
    expect(parseLocator("page.getByRole('button', { name: 'Place order' })")).toEqual({ kind: 'role', role: 'button', name: 'Place order' });
    expect(parseLocator("getByTestId('place-order')").kind).toBe('testid');
    expect(parseLocator("page.locator('#btn-23 > span')")).toEqual({ kind: 'css', css: '#btn-23 > span' });
  });

  it('the fixed wait is flaky across repeats and auto-waiting is stable', () => {
    const flaky = run(['npx playwright test cart.spec.ts --repeat-each 10']).out.join('\n');
    expect(flaky).toContain('passed');
    expect(flaky).toContain('failed');
    expect(run(['edit cart.spec.ts wait auto', 'npx playwright test cart.spec.ts --repeat-each 10']).out.join('\n')).toContain('10 passed\n'.trim());
  });

  it('a role locator needs the accessible name in the app', () => {
    expect(run([ROLE, 'npx playwright test checkout.spec.ts']).out.join('\n')).toContain('no accessible name');
    expect(run([ROLE, 'app fix button-name', 'npx playwright test checkout.spec.ts']).out.join('\n')).toContain('1 passed');
    expect(run([`edit checkout.spec.ts locator "locator('.btn-primary')"`, 'npx playwright test checkout.spec.ts']).out.join('\n')).toContain('strict mode violation');
  });

  it('a full walkthrough completes every task', () => {
    const lines = [
      'npx playwright test', 'npx playwright test cart.spec.ts --repeat-each 10', 'edit cart.spec.ts wait auto', 'npx playwright test cart.spec.ts --repeat-each 10',
      'a11y scan /checkout', 'app fix button-name', 'app fix image-alt', 'a11y scan /checkout', ROLE, 'npx playwright test checkout.spec.ts',
    ];
    const { world } = run(lines);
    expect(Object.entries(UI_SIM.checks).filter(([, c]) => c(world, lines)).map(([k]) => k).sort()).toEqual(Object.keys(UI_SIM.checks).sort());
  });
});
