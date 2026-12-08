import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, partition, quorum } from './sim';

describe('replication-consistency model', () => {
  it('N=3, W=1, R=1 can read stale data', () => {
    expect(quorum(3, 1, 1)).toMatchObject({"strong": false, "key": "stale"});
  });
  it('N=3, W=2, R=2 is a majority quorum', () => {
    expect(quorum(3, 2, 2)).toMatchObject({"strong": true, "tolerates": 1, "key": "consistent"});
  });
  it('W=N leaves no room for failures', () => {
    expect(quorum(3, 3, 1)).toMatchObject({"strong": true, "tolerates": 0, "key": "fragile"});
  });
  it('CP rejects writes during a partition', () => {
    expect(partition('cp', 30)).toMatchObject({"rejected": 6000, "key": "unavailable"});
  });
  it('AP accepts writes that later conflict', () => {
    expect(partition('ap', 30)).toMatchObject({"conflicts": 90, "key": "divergent"});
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
