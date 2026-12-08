import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, reportStat, underLoad } from './sim';

describe('performance-load-testing model', () => {
  it('low load is healthy', () => {
    expect(underLoad(60, false)).toMatchObject({"key": "healthy"});
  });
  it('near capacity is slow', () => {
    expect(underLoad(180, false)).toMatchObject({"key": "slow"});
  });
  it('past capacity fails', () => {
    expect(underLoad(300, false)).toMatchObject({"key": "failing"});
  });
  it('a cache raises capacity', () => {
    expect(underLoad(300, true)).toMatchObject({"errors": 0});
  });
  it('averages hide the tail', () => {
    expect(reportStat('average')).toMatchObject({"key": "hidden"});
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
