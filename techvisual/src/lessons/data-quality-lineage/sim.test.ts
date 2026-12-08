import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, badLoad, findCause } from './sim';

describe('data-quality-lineage model', () => {
  it('no checks is silent', () => {
    expect(badLoad('none', true)).toMatchObject({"key": "silent", "hoursToNotice": 72});
  });
  it('range checks that block stop bad data', () => {
    expect(badLoad('range', true)).toMatchObject({"key": "blocked", "reachedDashboard": false});
  });
  it('range checks that only warn still alert', () => {
    expect(badLoad('range', false)).toMatchObject({"key": "alerted"});
  });
  it('column lineage is fast', () => {
    expect(findCause('column')).toMatchObject({"key": "fast"});
  });
  it('no lineage is slow to debug', () => {
    expect(findCause('none')).toMatchObject({"key": "lost"});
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
