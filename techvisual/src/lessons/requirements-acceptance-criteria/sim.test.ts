import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, costOfChange, storyClarity } from './sim';

describe('requirements-acceptance-criteria model', () => {
  it('no criteria is vague', () => {
    expect(storyClarity('none', false)).toMatchObject({"key": "vague", "lateDefects": 8});
  });
  it('edge cases make it clear', () => {
    expect(storyClarity('edge', false)).toMatchObject({"key": "clear"});
  });
  it('examples reduce defects', () => {
    expect(storyClarity('happy', true)).toMatchObject({"lateDefects": 3});
  });
  it('refinement is cheap', () => {
    expect(costOfChange('refinement')).toMatchObject({"key": "cheap", "hours": 1});
  });
  it('production is expensive', () => {
    expect(costOfChange('production')).toMatchObject({"key": "expensive"});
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
