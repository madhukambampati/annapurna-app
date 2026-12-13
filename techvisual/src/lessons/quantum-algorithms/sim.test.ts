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
      expect(result.table?.rows.length).toBeGreaterThan(0);
      expect(JSON.stringify(result)).not.toMatch(/NaN|Infinity|null/);
    }
  }
});

it('matches the closed form for every offered round and register size', () => {
  for (let bits = 2; bits <= 5; bits++) {
    for (let rounds = 0; rounds <= 6; rounds++) {
      const angle = Math.asin(1 / Math.sqrt(2 ** bits));
      const expected = 100 * Math.sin((2 * rounds + 1) * angle) ** 2;
      const result = EXPERIMENT.evaluate({ bits, rounds });
      expect(result.metrics[0]!.value).toBeCloseTo(expected, 2);
      expect(result.table?.rows).toHaveLength(rounds + 1);
    }
  }
});

it('requires both steps and loses the peak after overshooting', () => {
  for (const inputs of sampleInputs(BREAK_IT)) {
    const incomplete = inputs.skipMark || inputs.skipMix;
    expect(BREAK_IT.evaluate(inputs).metrics[0]!.value).toBe(incomplete ? 25 : 100);
  }
  expect(EXPERIMENT.evaluate({ bits: 2, rounds: 2 }).metrics[0]!.value).toBe(25);
});

it('shows the baseline and every completed Grover round in the chart', () => {
  const { visual, metrics } = EXPERIMENT.evaluate({ bits: 3, rounds: 3 });
  if (visual?.kind !== 'distribution') throw new Error('Expected a probability trace');
  expect(visual.bars).toHaveLength(4);
  [12.5, 78.125, 94.53125, 33.0078125].forEach((expected, i) => {
    expect(visual.bars[i]!.percent).toBeCloseTo(expected, 1);
  });
  expect(visual.bars.at(-1)!.percent).toBe(metrics[0]!.value);
});
