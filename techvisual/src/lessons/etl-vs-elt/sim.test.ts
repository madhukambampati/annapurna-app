import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, pipeline, rerun } from './sim';

describe('etl-vs-elt model', () => {
  it('ELT keeps flexibility', () => {
    expect(pipeline('elt', false)).toMatchObject({"key": "flexible"});
  });
  it('ETL without raw data is rigid', () => {
    expect(pipeline('etl', false)).toMatchObject({"key": "rigid"});
  });
  it('append re-run duplicates', () => {
    expect(rerun('append')).toMatchObject({"duplicates": 5000, "key": "duplicated"});
  });
  it('merge re-run is safe', () => {
    expect(rerun('merge')).toMatchObject({"duplicates": 0, "key": "merged"});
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
