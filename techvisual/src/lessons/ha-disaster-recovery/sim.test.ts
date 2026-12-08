import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, availability, drStrategy } from './sim';

describe('ha-disaster-recovery model', () => {
  it('one zone at 99.5% misses 99.99%', () => {
    expect(availability(1)).toMatchObject({"pct": 99.5, "key": "missesSlo"});
  });
  it('two zones meet it', () => {
    expect(availability(2)).toMatchObject({"pct": 99.9975, "key": "meetsSlo"});
  });
  it('backup and restore is far off a one-hour RTO', () => {
    expect(drStrategy('backup', 60)).toMatchObject({"rtoMin": 720, "key": "farOff"});
  });
  it('pilot light meets a one-hour RTO', () => {
    expect(drStrategy('pilot', 60)).toMatchObject({"key": "meets"});
  });
  it('active-active meets even five minutes', () => {
    expect(drStrategy('active', 5)).toMatchObject({"rtoMin": 1, "key": "meets"});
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
