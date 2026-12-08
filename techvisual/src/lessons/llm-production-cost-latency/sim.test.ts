import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, costLatency, outage } from './sim';

describe('llm-production-cost-latency model', () => {
  it('large model with big context overspends', () => {
    expect(costLatency('large', 20, false)).toMatchObject({"key": "overspend"});
  });
  it('small model with caching is efficient', () => {
    expect(costLatency('small', 20, true)).toMatchObject({"key": "efficient"});
  });
  it('caching cuts latency', () => {
    expect(costLatency('large', 20, true)).toMatchObject({"firstTokenMs": 780});
  });
  it('no fallback means down', () => {
    expect(outage('none')).toMatchObject({"key": "down"});
  });
  it('fallback keeps answering', () => {
    expect(outage('fallback')).toMatchObject({"key": "degraded"});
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
