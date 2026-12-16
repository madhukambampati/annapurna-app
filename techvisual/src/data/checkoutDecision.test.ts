import { describe, expect, it } from 'vitest';
import { simulate, START, TARGET } from '../sims/checkout/experiment';
import { checkoutDecision } from './checkoutDecision';
import { dataScientistInterview } from './dataScientistInterview';
import { browserProjects } from './setup/browserProjects';
import { projectGuides } from './setup/projects';

const step = (id: string) => checkoutDecision.steps.find(row => row.id === id)!.text;
const count = (value: number) => value.toLocaleString('en-US');

describe('Data Scientist portfolio', () => {
  it('offers a complete browser route and a matching optional local starter', () => {
    const id = checkoutDecision.id;
    const file = checkoutDecision.starters![0]!.file;
    expect(browserProjects[id]!.url).toBe('/labs/checkout-experiment');
    expect(projectGuides[id]!.steps.join(' ')).toContain('python3 ' + file);
    expect(checkoutDecision.starterIntro).toContain(file);
    expect(checkoutDecision.practice).toContain('interview:' + dataScientistInterview.pathId);
    expect(dataScientistInterview.questions.flatMap(q => q.practice)).toContain('project:' + id);
  });

  it('uses the same pilot and tracking fault that a learner can reproduce in the lab', () => {
    const pilot = simulate(START);
    expect(pilot.decision).toBe('wait');
    expect(step('pilot')).toContain('−' + Math.abs(pilot.difference).toFixed(2));
    const dropped = simulate({ ...START, size: TARGET, drop: true });
    expect(dropped.decision).toBe('tracking');
    expect(step('tracking')).toContain(dropped.b.rate.toFixed(2) + '%');
    for (const n of [dropped.b.orders, dropped.b.recorded, dropped.b.missing]) {
      expect(step('tracking')).toContain(count(n));
    }
  });

  it('uses the payment fault and repaired counts consistently in the project and interview', () => {
    const broken = simulate({ ...START, size: TARGET, fault: true });
    const story = dataScientistInterview.questions.find(q => q.id === 'explain-hold')!.answer.join(' ');
    expect(broken.decision).toBe('payments');
    for (const text of [story, step('payments')]) {
      expect(text).toContain(count(broken.a.errors));
      expect(text).toContain(count(broken.b.errors));
      expect(text).toContain(broken.errorGap.toFixed(2));
    }
    const final = simulate({ ...START, size: TARGET });
    expect(final.decision).toBe('release');
    expect(step('recheck')).toContain(count(final.a.orders));
    expect(step('recheck')).toContain(count(final.b.orders));
    for (const n of [final.difference, final.interval!.low, final.interval!.high]) {
      expect(step('recheck')).toContain('+' + n.toFixed(2));
    }
    expect(final.a.errors).toBe(final.b.errors);
  });
});
