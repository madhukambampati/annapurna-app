import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, decisionMemory, styleFit } from './sim';

describe('architecture-decisions model', () => {
  it('microservices for one team are overbuilt', () => {
    expect(styleFit('microservices', 1)).toMatchObject({"key": "overbuilt"});
  });
  it('monolith for one team fits', () => {
    expect(styleFit('monolith', 1)).toMatchObject({"key": "fits"});
  });
  it('monolith for many teams bottlenecks', () => {
    expect(styleFit('monolith', 8)).toMatchObject({"key": "bottleneck"});
  });
  it('microservices for many teams fit', () => {
    expect(styleFit('microservices', 6)).toMatchObject({"key": "fits"});
  });
  it('adrs keep decisions known', () => {
    expect(decisionMemory('adr')).toMatchObject({"key": "known"});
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
