import { describe, expect, it } from 'vitest';
import { findProject, PROJECTS } from '../data/projects';
import { evaluateCheckoutProject } from './checkoutProject';
import { releaseReport } from './releaseReport';
import { evaluatePlan, PROFILE_IDS } from './releaseReliability';

describe('runnable checkout projects', () => {
  it('registers the three projects with workbenches', () => {
    for (const id of ['checkout-api-contract', 'checkout-browser-automation', 'checkout-release-evidence']) {
      const p = findProject(id);
      expect(p?.workbench, id).toBeDefined();
      expect(p?.steps.some((s) => s.id === 'workbench'), id).toBe(true);
    }
    expect(new Set(PROJECTS.map((p) => p.id)).size).toBe(PROJECTS.length);
  });

  it('needs a control case and a regression-catching case', () => {
    expect(evaluateCheckoutProject([{ price: 150, quantity: 1, expected: 150 }]).complete).toBe(false);
    expect(evaluateCheckoutProject([{ price: 150, quantity: 2, expected: 300 }]).complete).toBe(false);
    expect(evaluateCheckoutProject([{ price: 150, quantity: 1, expected: 150 }, { price: 150, quantity: 2, expected: 300 }]).complete).toBe(true);
    // Expected values copied from the broken candidate fail the correct one.
    expect(evaluateCheckoutProject([{ price: 150, quantity: 1, expected: 150 }, { price: 150, quantity: 2, expected: 150 }]).complete).toBe(false);
  });

  it('writes a Markdown evidence report with the decision and every run', () => {
    const plan = evaluatePlan({ assertion: 'ready', profiles: [...PROFILE_IDS], quantityCoverage: true, overloaded: false });
    expect(plan.canPromoteFixed).toBe(true);
    const md = releaseReport(plan, 'fixed', 'ready');
    expect(md).toContain('# Checkout release evidence');
    expect(md).toContain('TechVisual simulation');
    expect(md).toContain('Recommend the corrected candidate');
    expect(md.split('\n').filter((l) => l.startsWith('| Corrected') || l.startsWith('| Seeded'))).toHaveLength(plan.knownGood.length + plan.candidate.length);
    expect(evaluatePlan({ assertion: 'ready', profiles: [...PROFILE_IDS], quantityCoverage: true, overloaded: true }).canPromoteFixed).toBe(false);
  });
});
