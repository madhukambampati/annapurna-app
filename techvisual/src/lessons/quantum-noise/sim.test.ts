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

it('computes independent and perfectly correlated errors', () => {
  const failure = (rate: number, shared = false) =>
    EXPERIMENT.evaluate({ rate, shared }).metrics[1]!.value;
  expect([0, 10, 50, 90, 100].map(rate => failure(rate))).toEqual([0, 2.8, 50, 97.2, 100]);
  expect(failure(10, true)).toBe(10);
});

it('decodes any one flip and fails for two or more', () => {
  for (const inputs of sampleInputs(BREAK_IT)) {
    const count = Object.values(inputs).filter(Boolean).length;
    expect(BREAK_IT.evaluate(inputs).metrics[1]!.value).toBe(Number(count > 1));
  }
});

it('shows why the same neighbour checks can imply different votes', () => {
  const oneFlip = BREAK_IT.evaluate({ first: false, second: true, third: false });
  const twoFlips = BREAK_IT.evaluate({ first: true, second: false, third: true });
  expect(oneFlip.table).toEqual(twoFlips.table);
  expect(oneFlip.table!.rows.map(row => row.cells[1])).toEqual([1, 1]);
  for (const result of [oneFlip, twoFlips]) {
    const visual = result.visual;
    if (visual?.kind !== 'slots') throw new Error('Expected a bit-by-bit vote');
    expect(visual.frames[0]!.values.join('')).toBe(result.metrics[0]!.value);
    expect(visual.frames[1]!.values).toEqual([result.metrics[1]!.value]);
  }
});
