import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, pinning, reuse } from './sim';

describe('terraform-modules-variables model', () => {
  it('copying three environments means three fixes', () => {
    expect(reuse('copy', 3)).toMatchObject({"lines": 360, "placesToFix": 3, "key": "duplicated"});
  });
  it('a module means one fix', () => {
    expect(reuse('module', 3)).toMatchObject({"lines": 156, "placesToFix": 1, "key": "reusable"});
  });
  it('a branch source picks up breaking changes', () => {
    expect(pinning('branch')).toMatchObject({"unexpected": 14, "key": "surprise"});
  });
  it('a version constraint avoids it', () => {
    expect(pinning('range')).toMatchObject({"unexpected": 0, "key": "controlled"});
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
