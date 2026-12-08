import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, leak, lifetime } from './sim';

describe('secrets-management model', () => {
  it('hard-coded without scanning is exposed', () => {
    expect(leak('code', false)).toMatchObject({"key": "exposed"});
  });
  it('runtime injection keeps it out of code', () => {
    expect(leak('env', false)).toMatchObject({"exposedHours": 0, "key": "notInCode"});
  });
  it('yearly static key is long-lived', () => {
    expect(lifetime('static', 365)).toMatchObject({"key": "longLived"});
  });
  it('OIDC token is short-lived', () => {
    expect(lifetime('oidc', 365)).toMatchObject({"hours": 1, "key": "shortLived"});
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
