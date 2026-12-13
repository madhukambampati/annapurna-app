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

it('honours certainty at both ends and counts every shot', () => {
  for (const chance of [0, 25, 50, 75, 100]) {
    const result = EXPERIMENT.evaluate({ chance, shots: 128 });
    const [zeros, ones] = result.table!.rows.map(row => Number(row.cells[2]));
    expect(zeros! + ones!).toBe(128);
    if (chance === 0 || chance === 100) expect(ones).toBe(chance ? 128 : 0);
  }
});

it('keeps the same ideal measurement until a fresh preparation', () => {
  const repeated = BREAK_IT.evaluate({ reuse: true, shots: 16 });
  expect([0, 16]).toContain(repeated.metrics[1]!.value);
  expect(BREAK_IT.evaluate({ reuse: false, shots: 16 }).metrics[1]!.value).toBeGreaterThan(0);
});

it('reproduces the worked lamp tally and the first eight reads', () => {
  const run = EXPERIMENT.evaluate({ chance: 50, shots: 16 });
  expect(run.metrics.map(metric => metric.value)).toEqual([16, 10, '10110101']);
  expect(run.table!.rows.map(row => row.cells[2])).toEqual([6, 10]);
  const reused = BREAK_IT.evaluate({ reuse: true, shots: 16 });
  expect(reused.metrics[1]!.value).toBe(16);
  expect(reused.metrics[2]!.value).toBe('11111111');
  for (const [result, observed] of [[run, 62.5], [reused, 100]] as const) {
    const chart = result.visual;
    if (chart?.kind !== 'distribution') throw new Error('Expected initial and observed chances');
    expect(chart.bars.map(bar => bar.percent)).toEqual([50, 50, observed]);
  }
});
