import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, partitioning, replay } from './sim';

describe('kafka-topics-partitions model', () => {
  it('three partitions cannot carry 12,000/s', () => {
    expect(partitioning(3, false)).toMatchObject({"capacity": 6000, "key": "tooFew"});
  });
  it('enough partitions without keys loses order', () => {
    expect(partitioning(12, false)).toMatchObject({"ordered": false, "key": "unordered"});
  });
  it('keys keep order', () => {
    expect(partitioning(12, true)).toMatchObject({"ordered": true, "key": "balanced"});
  });
  it('7 days retention allows replay', () => {
    expect(replay(7)).toMatchObject({"replayable": true, "key": "replayable"});
  });
  it('1 day loses 2 days', () => {
    expect(replay(1)).toMatchObject({"lostDays": 2, "key": "partial"});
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
