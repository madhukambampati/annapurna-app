import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, promotion, tagRef } from './sim';

describe('artifacts-registries model', () => {
  it('rebuilding per environment produces mismatches', () => {
    expect(promotion('rebuild', 50)).toMatchObject({"mismatches": 4, "key": "untested"});
  });
  it('promoting one artifact produces none', () => {
    expect(promotion('promote', 50)).toMatchObject({"mismatches": 0, "key": "identical"});
  });
  it('latest is a moving target', () => {
    expect(tagRef('latest')).toMatchObject({"reproducible": false, "key": "moving"});
  });
  it('a digest is pinned', () => {
    expect(tagRef('digest')).toMatchObject({"reproducible": true, "key": "pinned"});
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
