import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, fit, leakage } from './sim';

describe('ml-training-overfitting model', () => {
  it('moderate depth with lots of data fits', () => {
    expect(fit(8, 20000)).toMatchObject({"key": "good"});
  });
  it('very deep tree overfits', () => {
    expect(fit(20, 20000)).toMatchObject({"key": "overfit"});
  });
  it('very shallow tree underfits', () => {
    expect(fit(1, 20000)).toMatchObject({"key": "underfit"});
  });
  it('less data overfits sooner', () => {
    expect(fit(10, 2000)).toMatchObject({"key": "overfit"});
  });
  it('a leaky feature inflates scores', () => {
    expect(leakage('leaky')).toMatchObject({"key": "leak"});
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
