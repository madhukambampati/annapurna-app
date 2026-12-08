import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, cacheStats, stampede } from './sim';

describe('caching-cdns model', () => {
  it('a 10% cache with a 60 s TTL serves most reads', () => {
    expect(cacheStats(10, 60)).toMatchObject({"hit": 33, "key": "dbOverloaded"});
  });
  it('a 20% cache with a 60 s TTL is healthy', () => {
    expect(cacheStats(20, 60)).toMatchObject({"hit": 65, "key": "healthy"});
  });
  it('a long TTL makes data stale', () => {
    expect(cacheStats(40, 600)).toMatchObject({"stalePct": 30, "key": "tooStale"});
  });
  it('without a lock, every request during the rebuild queries the database', () => {
    expect(stampede(500, false)).toMatchObject({"queries": 1000, "key": "stampede"});
  });
  it('a lock lets one request rebuild', () => {
    expect(stampede(500, true)).toMatchObject({"queries": 1, "key": "protected"});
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
