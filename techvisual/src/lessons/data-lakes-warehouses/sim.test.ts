import { describe, expect, it } from 'vitest';
import { initialInputs, type PanelModel } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT, concurrentWrite, scan } from './sim';

describe('data-lakes-warehouses model', () => {
  it('CSV without partitions scans everything', () => {
    expect(scan('csv', false)).toMatchObject({"scannedGb": 3650, "key": "huge"});
  });
  it('Parquet with partitions scans little', () => {
    expect(scan('parquet', true)).toMatchObject({"key": "tiny"});
  });
  it('plain files break readers', () => {
    expect(concurrentWrite('files')).toMatchObject({"key": "inconsistent"});
  });
  it('table format is consistent', () => {
    expect(concurrentWrite('table')).toMatchObject({"brokenReads": 0, "key": "consistent"});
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
