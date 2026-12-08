import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, freshness, lateEvents } from './sim';

describe('batch-vs-stream model', () => {
  it('daily batch is stale', () => {
    expect(freshness(1440)).toMatchObject({"key": "stale"});
  });
  it('streaming is real time', () => {
    expect(freshness(0)).toMatchObject({"key": "realtime", "relativeCost": 3});
  });
  it('15 minute micro-batch is near real time', () => {
    expect(freshness(15)).toMatchObject({"key": "nearRealtime"});
  });
  it('processing time misplaces late events', () => {
    expect(lateEvents('processing', 0)).toMatchObject({"key": "misplaced"});
  });
  it('event time with 3 minute watermark is correct', () => {
    expect(lateEvents('event', 3)).toMatchObject({"counted": 1000, "key": "correct"});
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
