import { describe, expect, it } from 'vitest';
import en from '../../../content/cleaning-order-data/en.json';
import { challengePair } from '../../lesson-kit/beginner/modelChallenge';
import { initialInputs, sampleInputs, type Outcome } from '../../lesson-kit/model';
import { makeText } from '../../lesson-kit/text';
import { BREAK_IT, EXPERIMENT } from './sim';

const totals = (run: Outcome) => Object.fromEntries(run.metrics.map(m => [m.labelKey, m.value]));
const receipts = (receipt: string, conflict = false) => EXPERIMENT.evaluate({ receipt, conflict });
const report = (fill: boolean, repeat: boolean) => BREAK_IT.evaluate({ fill, repeat });
const text = makeText(en.strings);

describe('cleaning order data', () => {
  it('preserves the original rows and the three decisions in the worked example', () => {
    const worked = receipts('blank');
    expect(worked.table!.rows.map(row => row.cells)).toEqual([
      [1, 'A', '120', '@accepted'], [2, 'B', '0', '@accepted'], [3, 'C', '@blank', '@holdMissing'],
      [4, 'D', '60', '@accepted'], [5, 'D', '60', '@copy'],
    ]);
    expect(totals(worked)).toEqual({ subtotal: 180, count: 3, average: 60, held: 1, copies: 1 });
    expect(worked).toEqual(report(false, false));
  });

  it('changes the divisor for a real zero and keeps unreadable inputs distinct from blanks', () => {
    expect(totals(receipts('0'))).toEqual({ subtotal: 180, count: 4, average: 45, held: 0, copies: 1 });
    expect(totals(receipts('40'))).toEqual({ subtotal: 220, count: 4, average: 55, held: 0, copies: 1 });
    const invalid = receipts('oops');
    expect(totals(invalid)).toEqual(totals(receipts('blank')));
    expect(invalid.table!.rows[2]!.cells).toEqual([3, 'C', 'oops', '@holdInvalid']);
    expect(invalid.statusKey).not.toBe(receipts('blank').statusKey);
  });

  it('holds both incompatible versions of an order, even when a different amount is missing', () => {
    const result = receipts('40', true);
    expect(totals(result)).toEqual({ subtotal: 160, count: 3, average: 53.33, held: 2, copies: 0 });
    expect(result.table!.rows.slice(-2).map(row => row.cells.at(-1))).toEqual(['@holdConflict', '@holdConflict']);
    expect(totals(receipts('blank', true))).toEqual({ subtotal: 120, count: 2, average: 60, held: 3, copies: 0 });
  });

  it('reveals why checking only the mean or only the subtotal can miss a broken report', () => {
    expect(totals(report(true, false))).toEqual({ subtotal: 180, count: 4, average: 45, held: 0, copies: 1 });
    expect(totals(report(false, true))).toEqual({ subtotal: 240, count: 4, average: 60, held: 1, copies: 0 });
    expect(totals(report(true, true))).toEqual({ subtotal: 240, count: 5, average: 48, held: 0, copies: 0 });
    expect(report(false, false).status).toBe('ok');
  });

  for (const panel of [EXPERIMENT, BREAK_IT]) {
    it(panel.testId + ' reconciles every row, the picture and the metrics for every control combination', () => {
      for (const input of sampleInputs(panel)) {
        const run = panel.evaluate(input);
        const values = totals(run);
        const picture = run.visual;
        if (picture?.kind !== 'slots') throw new Error('Expected row decisions');
        const counted = picture.frames[2]!.values.filter(v => typeof v === 'number');
        expect(counted.length).toBe(values.count);
        expect(counted.reduce((sum, v) => sum + v, 0)).toBe(values.subtotal);
        expect(counted.length + Number(values.held) + Number(values.copies)).toBe(5);
        expect(text(run.statusKey, run.vars)).not.toMatch(/[{}]|NaN|undefined|Infinity/);
        expect(run.table!.rows).toHaveLength(5);
      }
    });

    it(panel.testId + ' starts with safe rules and offers a contrasting, repairable workshop outcome', () => {
      const { first, other } = challengePair(panel);
      expect(first.inputs).toEqual(initialInputs(panel));
      expect(first.result.status).toBe('ok');
      expect(other.result.metrics).not.toEqual(first.result.metrics);
      expect(text(other.result.statusKey, other.result.vars)).not.toBe(text(first.result.statusKey, first.result.vars));
      expect(panel.evaluate(first.inputs)).toEqual(first.result);
    });
  }
});
