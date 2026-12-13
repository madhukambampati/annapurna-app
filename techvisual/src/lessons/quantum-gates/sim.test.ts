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

it('reverses both H and X and preserves probability', () => {
  for (const input of [false, true]) {
    for (const gate of ['X', 'H']) {
      const result = EXPERIMENT.evaluate({ input, first: gate, second: gate });
      expect(result.metrics[1]!.value).toBe(input ? 100 : 0);
    }
  }
  for (const inputs of sampleInputs(EXPERIMENT)) {
    const [zero, one] = EXPERIMENT.evaluate(inputs).metrics;
    expect(Number(zero!.value) + Number(one!.value)).toBe(100);
  }
});

it('retains the relative minus sign and shows a failed undo', () => {
  const h1 = EXPERIMENT.evaluate({ input: true, first: 'H', second: 'I' });
  expect(h1.table!.rows[1]!.cells[2]).toBe(-0.707);
  expect(BREAK_IT.evaluate({ second: 'I' }).metrics[1]!.value).toBe(100);
  expect(BREAK_IT.evaluate({ second: 'X' }).metrics[1]!.value).toBe(0);
});

it('draws the probabilities obtained by squaring the displayed amplitudes', () => {
  for (const inputs of sampleInputs(EXPERIMENT)) {
    const result = EXPERIMENT.evaluate(inputs);
    const amplitudes = result.table!.rows.at(-1)!.cells.slice(1).map(Number);
    const visual = result.visual;
    if (visual?.kind !== 'distribution') throw new Error('Expected the readout chart');
    for (const [i, amplitude] of amplitudes.entries()) {
      // The table rounds amplitudes to three decimal places.
      expect(visual.bars[i]!.percent).toBeCloseTo(100 * amplitude ** 2, 1);
    }
  }
});
