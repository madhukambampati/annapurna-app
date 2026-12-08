import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, expiry, trust } from './sim';

describe('certificates-tls model', () => {
  it('full chain and matching name is trusted', () => {
    expect(trust('full', true)).toMatchObject({"key": "trusted", "failingClients": 0});
  });
  it('missing intermediate is incomplete', () => {
    expect(trust('leaf', true)).toMatchObject({"key": "incomplete"});
  });
  it('wrong name fails', () => {
    expect(trust('full', false)).toMatchObject({"key": "mismatch"});
  });
  it('manual renewal is likely to fail', () => {
    expect(expiry('manual', false)).toMatchObject({"key": "likely"});
  });
  it('ACME with monitoring is safe', () => {
    expect(expiry('acme', true)).toMatchObject({"key": "safe"});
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
