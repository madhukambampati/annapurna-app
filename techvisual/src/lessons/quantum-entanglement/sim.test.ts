import { expect, it } from 'vitest';
import { challengePair } from '../../lesson-kit/beginner/modelChallenge';
import { sampleInputs } from '../../lesson-kit/model';
import { EXPERIMENT, BREAK_IT } from './sim';

it('offers reachable workshop targets with different measurements', () => {
  for (const model of [EXPERIMENT, BREAK_IT]) {
    const { first, other } = challengePair(model);
    expect(first.result.status).toBe('ok');
    expect(other.result.metrics).not.toEqual(first.result.metrics);
    expect(model.evaluate(first.inputs)).toEqual(first.result);
    for (const inputs of sampleInputs(model)) {
      const result = model.evaluate(inputs);
      expect(result.table?.rows.length).toBeGreaterThan(1);
      expect(JSON.stringify(result)).not.toMatch(/NaN|Infinity|null/);
    }
  }
});

it('distinguishes a Bell pair and a mixture only in the second comparison', () => {
  for (const records of [false, true]) {
    const match = (leftX: boolean, rightX: boolean) =>
      EXPERIMENT.evaluate({ leftX, rightX, records }).metrics[0]!.value;
    expect(match(false, false)).toBe(100);
    expect(match(true, false)).toBe(50);
    expect(match(true, true)).toBe(records ? 50 : 100);
  }
});

it('keeps the local readings fair while changing the pair statistics', () => {
  for (const model of [EXPERIMENT, BREAK_IT]) {
    for (const inputs of sampleInputs(model)) {
      const rows = model.evaluate(inputs).table!.rows;
      const p = rows.map(row => Number.parseFloat(String(row.cells[1])));
      expect(p.reduce((sum, n) => sum + n, 0)).toBe(100);
      expect(p[2]! + p[3]!).toBe(50);
      expect(p[1]! + p[3]!).toBe(50);
    }
  }
  expect(BREAK_IT.evaluate({ swap: true, different: false }).metrics[0]!.value).toBe(0);
});

it('charts each pair in left-to-right order and matches the agreement metric', () => {
  for (const model of [EXPERIMENT, BREAK_IT]) {
    for (const inputs of sampleInputs(model)) {
      const { visual, metrics } = model.evaluate(inputs);
      if (visual?.kind !== 'distribution') throw new Error('Expected a joint probability chart');
      expect(visual.bars.map(bar => bar.label)).toEqual(['00', '01', '10', '11']);
      expect(visual.bars[0]!.percent + visual.bars[3]!.percent).toBe(metrics[0]!.value);
    }
  }
});
