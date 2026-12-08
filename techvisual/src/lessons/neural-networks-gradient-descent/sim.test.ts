import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, earlyStop, train } from './sim';

describe('neural-networks-gradient-descent model', () => {
  it('tiny learning rate is slow', () => {
    expect(train(0.01, 50)).toMatchObject({"key": "slow"});
  });
  it('moderate learning rate converges', () => {
    expect(train(0.3, 50)).toMatchObject({"key": "converged"});
  });
  it('too large a learning rate diverges', () => {
    expect(train(1.1, 50)).toMatchObject({"key": "diverged"});
  });
  it('early stopping keeps best weights', () => {
    expect(earlyStop(true)).toMatchObject({"key": "stopped"});
  });
  it('no early stopping overtrains', () => {
    expect(earlyStop(false)).toMatchObject({"key": "overtrained"});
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
