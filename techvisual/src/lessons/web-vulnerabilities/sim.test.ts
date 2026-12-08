import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, sqli, xss } from './sim';

describe('web-vulnerabilities model', () => {
  it('concatenation is injectable', () => {
    expect(sqli('concat')).toMatchObject({"key": "injected", "rowsReturned": 1200});
  });
  it('parameterised query is safe', () => {
    expect(sqli('param')).toMatchObject({"key": "safe", "rowsReturned": 0});
  });
  it('no defences runs the script', () => {
    expect(xss(false, false)).toMatchObject({"runs": true, "key": "executed"});
  });
  it('both defences are layered', () => {
    expect(xss(true, true)).toMatchObject({"key": "layered"});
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
