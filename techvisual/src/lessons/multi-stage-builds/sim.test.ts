import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, context, image } from './sim';

describe('multi-stage-builds model', () => {
  it('a full single-stage image is bloated', () => {
    expect(image('full', false, 200)).toMatchObject({"mb": 1550, "key": "bloated"});
  });
  it('slim with multi-stage is reasonable', () => {
    expect(image('slim', true, 200)).toMatchObject({"mb": 270, "key": "okay"});
  });
  it('distroless with multi-stage is lean', () => {
    expect(image('distroless', true, 200)).toMatchObject({"mb": 105, "cves": 4, "key": "lean"});
  });
  it('no .dockerignore leaks the .env file', () => {
    expect(context(false, true)).toMatchObject({"leaked": true, "key": "secretLeak"});
  });
  it('a .dockerignore keeps context small', () => {
    expect(context(true, true)).toMatchObject({"mb": 3, "key": "clean"});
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
