import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, fit, logCost } from './sim';

describe('cloud-storage-types model', () => {
  it('block storage suits a database', () => {
    expect(fit('db', 'block')).toMatchObject({"score": 95, "key": "goodFit"});
  });
  it('object storage is a poor fit for database files', () => {
    expect(fit('db', 'object')).toMatchObject({"key": "poorFit"});
  });
  it('object storage suits uploads', () => {
    expect(fit('uploads', 'object')).toMatchObject({"key": "goodFit"});
  });
  it('standard storage for 100 TB of logs is expensive', () => {
    expect(logCost('standard', false)).toMatchObject({"monthly": 2300, "key": "expensive"});
  });
  it('a lifecycle rule makes it cheap', () => {
    expect(logCost('standard', true)).toMatchObject({"monthly": 410, "key": "cheap"});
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
