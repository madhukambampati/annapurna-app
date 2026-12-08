import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, computeCost, idle } from './sim';

describe('cloud-cost-optimisation model', () => {
  it('oversized, static, on-demand is wasteful', () => {
    expect(computeCost(20, false, 'ondemand')).toMatchObject({"vcpus": 100, "monthly": 3000, "key": "wasteful"});
  });
  it('right-sized and autoscaled improves', () => {
    expect(computeCost(60, true, 'ondemand')).toMatchObject({"key": "improving"});
  });
  it('right-sized, autoscaled and discounted is efficient', () => {
    expect(computeCost(60, true, 'mix')).toMatchObject({"key": "efficient"});
  });
  it('a year of forgotten resources', () => {
    expect(idle(12, false)).toMatchObject({"perMonth": 360, "total": 4320, "key": "bleeding"});
  });
  it('clean-up stops the leak', () => {
    expect(idle(12, true)).toMatchObject({"total": 0, "key": "clean"});
  });
});

function changes(m: PanelModel) {
  const start = initialInputs(m);
  const before = m.evaluate(start).statusKey;
  return m.controls.some((c) => {
    const vals = c.kind === 'toggle' ? [!c.initial] : c.kind === 'choice' ? c.options.map((o) => o.value) : [c.max, c.min];
    return vals.some((v) => m.evaluate({ ...start, [c.id]: v }).statusKey !== before);
  });
}

describe('panels', () => {
  it('one control change alters each panel status', () => {
    expect(changes(EXPERIMENT)).toBe(true);
    expect(changes(BREAK_IT)).toBe(true);
  });
});
