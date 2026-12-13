import { expect, it } from 'vitest';
import { BREAK_IT, EXPERIMENT, insert } from './sim';

it('opens an insertion gap without losing the tail at any boundary', () => {
  for (let i = 0; i <= 4; i++) {
    const expected = [12, 24, 36, 48];
    expected.splice(i, 0, 99);
    expect(insert(i)).toEqual({ values: expected, moves: 4 - i, lost: [] });
  }
  for (const bad of [-1, 5, 1.2]) expect(() => insert(bad)).toThrow(RangeError);
});

it('separates the append position from occupied slots', () => {
  for (const operation of ['read', 'remove']) {
    expect(EXPERIMENT.evaluate({ operation, index: 4 }).statusKey).toBe('outside');
  }
  expect(EXPERIMENT.evaluate({ operation: 'insert', index: 4 }).vars?.moves).toBe(0);
  expect(EXPERIMENT.evaluate({ operation: 'read', index: 2 }).vars?.ticket).toBe(36);
  const removed = EXPERIMENT.evaluate({ operation: 'remove', index: 1 });
  expect(removed.vars?.moves).toBe(2);
  expect(removed.table?.rows.map(r => r.cells[2])).toEqual([12, 36, 48, '@empty', '@empty']);
});

it('exposes overwritten tickets even when the count looks right', () => {
  expect(insert(1, true).lost).toEqual([36, 48]);
  expect(insert(3, true).lost).toEqual([]);
  expect(BREAK_IT.evaluate({ index: 1, overwrite: true }).statusKey).toBe('lost');
  expect(BREAK_IT.evaluate({ index: 1, overwrite: false }).statusKey).toBe('kept');
});

it('keeps the selected slot fixed while the values move or disappear', () => {
  for (const overwrite of [true, false]) {
    const result = BREAK_IT.evaluate({ index: 1, overwrite });
    const picture = result.visual;
    if (picture?.kind !== 'slots') throw new Error('An array needs a row of slots');
    expect(picture.frames[0]?.selected).toEqual([1]);
    expect(picture.frames[1]?.selected).toEqual([1]);
    expect(picture.frames[1]?.values).toEqual(result.table!.rows.map(row => row.cells[2]));
  }
});
