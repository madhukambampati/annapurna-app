import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, analyticsQuery, updateAnomaly } from './sim';

describe('data-modelling-normalisation model', () => {
  it('flat design has anomalies', () => {
    expect(updateAnomaly('flat')).toMatchObject({"key": "anomaly", "rowsToUpdate": 120});
  });
  it('normalised design is clean', () => {
    expect(updateAnomaly('normal')).toMatchObject({"key": "clean", "rowsToUpdate": 1});
  });
  it('oltp analytics is slow', () => {
    expect(analyticsQuery('oltp')).toMatchObject({"key": "slow"});
  });
  it('star schema is fast', () => {
    expect(analyticsQuery('star')).toMatchObject({"key": "fast", "joins": 2});
  });
  it('wide table needs no joins', () => {
    expect(analyticsQuery('wide')).toMatchObject({"joins": 0});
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
