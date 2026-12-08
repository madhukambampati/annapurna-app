import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, formAccess, issuesFound } from './sim';

describe('web-accessibility-testing model', () => {
  it('divs without labels block users', () => {
    expect(formAccess('divs', false)).toMatchObject({"key": "blocked"});
  });
  it('semantic with labels is usable', () => {
    expect(formAccess('semantic', true)).toMatchObject({"key": "usable", "completion": 100});
  });
  it('aria helps but is partial', () => {
    expect(formAccess('aria', true)).toMatchObject({"key": "partial"});
  });
  it('automated finds a minority', () => {
    expect(issuesFound('automated')).toMatchObject({"found": 40, "key": "partial"});
  });
  it('manual checks are thorough', () => {
    expect(issuesFound('full')).toMatchObject({"key": "thorough"});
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
