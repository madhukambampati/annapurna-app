import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, broadcastDomain, routeLookup } from './sim';

describe('routing-vlans model', () => {
  it('one vlan is flat', () => {
    expect(broadcastDomain(1, false)).toMatchObject({"key": "flat", "perDomain": 600});
  });
  it('vlans without filtering stay open', () => {
    expect(broadcastDomain(4, false)).toMatchObject({"key": "routed-open", "perDomain": 150});
  });
  it('vlans with filtering are segmented', () => {
    expect(broadcastDomain(4, true)).toMatchObject({"key": "segmented"});
  });
  it('no route drops', () => {
    expect(routeLookup('none')).toMatchObject({"key": "dropped", "delivered": false});
  });
  it('specific route is direct', () => {
    expect(routeLookup('specific')).toMatchObject({"key": "direct"});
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
