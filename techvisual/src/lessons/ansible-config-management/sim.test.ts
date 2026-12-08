import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, idempotency, rollout } from './sim';

describe('ansible-config-management model', () => {
  it('shell tasks repeat on every run', () => {
    expect(idempotency('shell', 3)).toMatchObject({"restarts": 3, "duplicateLines": 2, "key": "notIdempotent"});
  });
  it('modules change only once', () => {
    expect(idempotency('module', 3)).toMatchObject({"restarts": 1, "duplicateLines": 0, "key": "idempotent"});
  });
  it('all servers at once is an outage', () => {
    expect(rollout(100, false)).toMatchObject({"broken": 100, "key": "outage"});
  });
  it('small batches that stop on failure contain it', () => {
    expect(rollout(5, true)).toMatchObject({"broken": 5, "key": "contained"});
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
