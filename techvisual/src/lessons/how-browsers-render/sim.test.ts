import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, renderTimings, layoutThrash } from './sim';

describe('how-browsers-render model', () => {
  it('blocking script with big image is poor', () => {
    expect(renderTimings('blocking', 1500)).toMatchObject({"key": "poor"});
  });
  it('defer with small image is good', () => {
    expect(renderTimings('defer', 200)).toMatchObject({"key": "good"});
  });
  it('initial page needs work', () => {
    expect(renderTimings('blocking', 900)).toMatchObject({"key": "needs-work"});
  });
  it('shows the first heading while the larger image is still loading', () => {
    const small = renderTimings('defer', 50);
    const large = renderTimings('defer', 1500);
    expect(large.fcp).toBe(small.fcp);
    expect(large.lcp).toBeGreaterThan(small.lcp);
    expect(large.fcp).toBeLessThan(large.lcp);
    expect(renderTimings('blocking', 1500).fcp).toBeGreaterThan(large.fcp);
    expect(EXPERIMENT.evaluate({ script: 'defer', image: 1500 }).metrics).toMatchObject([
      { labelKey: 'exp.m.fcp', value: large.fcp },
      { labelKey: 'exp.m.lcp', value: large.lcp },
    ]);
  });
  it('interleaving thrashes layout', () => {
    expect(layoutThrash('interleaved')).toMatchObject({"key": "janky", "layouts": 100});
  });
  it('batching is smooth', () => {
    expect(layoutThrash('batched')).toMatchObject({"key": "smooth"});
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
