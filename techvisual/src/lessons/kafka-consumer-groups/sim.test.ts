import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, groupShare, pollTimeout } from './sim';

describe('kafka-consumer-groups model', () => {
  it('three consumers cannot keep up', () => {
    expect(groupShare(3)).toMatchObject({"throughput": 4500, "key": "behind"});
  });
  it('six consumers keep up', () => {
    expect(groupShare(6)).toMatchObject({"throughput": 9000, "key": "keepingUp"});
  });
  it('more consumers than partitions leaves some idle', () => {
    expect(groupShare(16)).toMatchObject({"idle": 4, "key": "idleMembers"});
  });
  it('slow batches past the poll deadline cause a storm', () => {
    expect(pollTimeout(400, 300, false)).toMatchObject({"rebalancesPerHour": 12, "key": "storm"});
  });
  it('batches within the deadline are stable', () => {
    expect(pollTimeout(100, 300, false)).toMatchObject({"rebalancesPerHour": 0, "key": "stable"});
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
