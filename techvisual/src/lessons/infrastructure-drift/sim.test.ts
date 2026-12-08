import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, drift, reconcile } from './sim';

describe('infrastructure-drift model', () => {
  it('weeks of undetected changes', () => {
    expect(drift(3, 8, false)).toMatchObject({"unknown": 24, "key": "unknownState"});
  });
  it('nightly detection keeps drift small', () => {
    expect(drift(3, 8, true)).toMatchObject({"unknown": 3, "key": "smallDrift"});
  });
  it('no manual changes means in sync', () => {
    expect(drift(0, 8, false)).toMatchObject({"unknown": 0, "key": "inSync"});
  });
  it('blind apply reverts by surprise', () => {
    expect(reconcile('applyBlind')).toMatchObject({"lostFix": true, "key": "surpriseRevert"});
  });
  it('review reconciles', () => {
    expect(reconcile('review')).toMatchObject({"portOpen": false, "key": "reviewed"});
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
