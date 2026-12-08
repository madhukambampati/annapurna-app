import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, bucket, windowBurst } from './sim';

describe('rate-limiting model', () => {
  it('demand within the rate and burst is allowed', () => {
    expect(bucket(50, 100, 50)).toMatchObject({"rejected": 0, "key": "allowed"});
  });
  it('demand above the rate is throttled after the burst', () => {
    expect(bucket(50, 100, 80)).toMatchObject({"allowed": 600, "rejected": 200, "key": "throttled"});
  });
  it('a huge burst lets a spike through', () => {
    expect(bucket(50, 500, 400)).toMatchObject({"backendPeak": 400, "key": "backendOverloaded"});
  });
  it('a fixed window allows twice the limit at the boundary', () => {
    expect(windowBurst('fixed', 100)).toMatchObject({"burst": 200, "key": "doubleBurst"});
  });
  it('a sliding window keeps to the limit', () => {
    expect(windowBurst('sliding', 100)).toMatchObject({"burst": 100, "key": "smooth"});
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
