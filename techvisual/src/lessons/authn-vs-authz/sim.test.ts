import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, objectAccess, takeover } from './sim';

describe('authn-vs-authz model', () => {
  it('password only is weak', () => {
    expect(takeover('password')).toMatchObject({"key": "weak"});
  });
  it('passkeys are strong', () => {
    expect(takeover('passkey')).toMatchObject({"key": "strong"});
  });
  it('login-only check leaks invoices', () => {
    expect(objectAccess('login')).toMatchObject({"exposed": 50000, "key": "idor"});
  });
  it('owner check is safe', () => {
    expect(objectAccess('owner')).toMatchObject({"exposed": 0});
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
