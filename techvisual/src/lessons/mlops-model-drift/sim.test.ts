import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, drift, rollback } from './sim';

describe('mlops-model-drift model', () => {
  it('unmonitored model decays silently', () => {
    expect(drift(6, 'none')).toMatchObject({"key": "silent"});
  });
  it('alerts surface drift', () => {
    expect(drift(6, 'alert')).toMatchObject({"key": "alerted"});
  });
  it('retraining keeps accuracy', () => {
    expect(drift(12, 'retrain')).toMatchObject({"key": "healthy"});
  });
  it('fresh model is healthy', () => {
    expect(drift(0, 'none')).toMatchObject({"key": "healthy"});
  });
  it('canary rollback is instant', () => {
    expect(rollback('canary')).toMatchObject({"key": "instant"});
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
