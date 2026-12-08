import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, rerenders, sourceOfTruth } from './sim';

describe('components-and-state model', () => {
  it('state at the top re-renders everything', () => {
    expect(rerenders('app', false)).toMatchObject({"key": "wide", "rendered": 52});
  });
  it('memo limits re-renders', () => {
    expect(rerenders('app', true)).toMatchObject({"key": "targeted"});
  });
  it('local state is targeted', () => {
    expect(rerenders('counter', false)).toMatchObject({"rendered": 1});
  });
  it('two copies drift', () => {
    expect(sourceOfTruth('two')).toMatchObject({"key": "drift"});
  });
  it('one source is consistent', () => {
    expect(sourceOfTruth('one')).toMatchObject({"key": "consistent"});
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
