import { expect, it } from 'vitest';
import { challengePair } from '../../lesson-kit/beginner/modelChallenge';
import { initialInputs, modelKeys } from '../../lesson-kit/model';
import en from '../../../content/ab-testing/en.json';
import { BREAK_IT, EXPERIMENT } from './sim';

it('reproduces the worked examples and changes precision without changing the rate gap', () => {
  const run = (size: number) => EXPERIMENT.evaluate({ size, rate: 24 });
  const small = run(100);
  const middle = run(1000);
  const large = run(4000);
  expect(small.metrics.map(x => x.value)).toEqual([4, 11.47, '-7.469 to 15.469']);
  expect(middle.metrics.map(x => x.value)).toEqual([4, 3.63, '0.373 to 7.627']);
  expect(large.metrics.map(x => x.value)).toEqual([4, 1.81, '2.187 to 5.813']);
  expect(large.table!.rows.map(r => r.cells)).toEqual([['A', 4000, 800, '20%'], ['B', 4000, 960, '24%']]);
  expect([small, middle, large].map(r => r.statusKey)).toEqual(['exp.uncertain', 'exp.small', 'exp.clears']);
  expect(EXPERIMENT.evaluate({ size: 4000, rate: 16 }).statusKey).toBe('exp.harm');
});

it('requires the lower limit to clear one point for all available settings', () => {
  for (let size = 100; size <= 4000; size += 100) {
    for (let rate = 16; rate <= 28; rate++) {
      const run = EXPERIMENT.evaluate({ size, rate });
      const margin = 1.96 * Math.sqrt((20 * 80 + rate * (100 - rate)) / size);
      expect(run.status === 'ok').toBe(rate - 20 - margin > 1);
      expect(run.table!.rows[1]!.cells[2]).toBe(size * rate / 100);
      expect(en.strings).toHaveProperty([run.statusKey]);
    }
  }
});

it('detects a reversed ranking even when the damaged extracts have matching row counts', () => {
  const valid = initialInputs(BREAK_IT);
  expect(BREAK_IT.evaluate(valid).metrics.map(x => x.value)).toEqual([0, -2, -2]);
  const missing = BREAK_IT.evaluate({ lostA: 0, lostB: 400 });
  expect(missing.statusKey).toBe('break.mismatch');
  expect(missing.metrics.map(x => x.value)).toEqual([400, 10, -2]);
  const matched = BREAK_IT.evaluate({ lostA: 400, lostB: 400 });
  expect(matched.statusKey).toBe('break.balanced');
  expect(matched.table!.rows.map(r => r.cells)).toEqual([['A', 1000, 600, 120, '20%'], ['B', 1000, 600, 180, '30%']]);
  expect(matched.metrics.map(x => x.value)).toEqual([800, 10, -2]);
  expect(BREAK_IT.evaluate(valid).statusKey).toBe('break.intact');
});

it('keeps the table, chart and counts consistent for every missing-data scenario', () => {
  for (let lostA = 0; lostA <= 500; lostA += 100) {
    for (let lostB = 0; lostB <= 500; lostB += 100) {
      const out = BREAK_IT.evaluate({ lostA, lostB });
      const chart = out.visual;
      if (chart?.kind !== 'distribution') throw new Error('Expected rate bars');
      expect(chart.bars.map(bar => bar.percent)).toEqual([20, 18000 / (1000 - lostB)]);
      expect(out.table!.rows.map(r => r.cells[2])).toEqual([1000 - lostA, 1000 - lostB]);
      expect(out.status === 'ok').toBe(lostA + lostB === 0);
    }
  }
});

it('provides distinct, reachable workshop goals with valid labels', () => {
  for (const model of [EXPERIMENT, BREAK_IT]) {
    const { first, other } = challengePair(model);
    expect(first.result.status).toBe('ok');
    expect(other.result.status).toBe('overloaded');
    expect(other.result.metrics).not.toEqual(first.result.metrics);
    expect(model.evaluate(first.inputs)).toEqual(first.result);
    expect(modelKeys(model).every(k => Object.hasOwn(en.strings, k))).toBe(true);
  }
});
