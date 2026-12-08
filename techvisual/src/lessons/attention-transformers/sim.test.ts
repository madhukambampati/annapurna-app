import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, cost, resolve } from './sim';

describe('attention-transformers model', () => {
  it('\'big\' points to the trophy', () => {
    expect(resolve('big', 6)).toMatchObject({"target": "trophy", "key": "clear"});
  });
  it('\'small\' points to the suitcase', () => {
    expect(resolve('small', 4)).toMatchObject({"target": "suitcase"});
  });
  it('one head is unsure', () => {
    expect(resolve('big', 1)).toMatchObject({"key": "unsure"});
  });
  it('KV cache keeps long contexts fast', () => {
    expect(cost(32000, true)).toMatchObject({"key": "fast"});
  });
  it('no cache with long context is too slow', () => {
    expect(cost(128000, false)).toMatchObject({"key": "tooSlow"});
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
