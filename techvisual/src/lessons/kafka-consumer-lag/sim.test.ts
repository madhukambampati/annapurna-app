import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, hotPartition, lag } from './sim';

describe('kafka-consumer-lag model', () => {
  it('producers ahead of consumers build lag', () => {
    expect(lag(9000, 6000)).toMatchObject({"offsets": 5400000, "key": "critical"});
  });
  it('enough consumers keep up', () => {
    expect(lag(6000, 6000)).toMatchObject({"offsets": 0, "key": "caughtUp"});
  });
  it('an even spread has no lag', () => {
    expect(hotPartition(17, false)).toMatchObject({"hotLag": 0, "key": "even"});
  });
  it('an average hides a hot partition', () => {
    expect(hotPartition(45, false)).toMatchObject({"hotLag": 720000, "avgLag": 120000, "key": "hidden"});
  });
  it('per-partition alerts see it', () => {
    expect(hotPartition(45, true)).toMatchObject({"visible": 720000, "key": "detected"});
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
