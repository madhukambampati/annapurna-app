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

it('reverses a 180 degree shift and keeps both probabilities normalised', () => {
  const one = (degrees: number) => EXPERIMENT.evaluate({ degrees }).metrics[1]!.value;
  expect([0, 45, 90, 180, 270, 360].map(one)).toEqual([0, 14.6, 50, 100, 50, 0]);
  for (let degrees = 0; degrees <= 360; degrees += 45) {
    const [a, b] = EXPERIMENT.evaluate({ degrees }).metrics;
    expect(Number(a!.value) + Number(b!.value)).toBeCloseTo(100);
  }
});

it('an intervening measurement washes out the phase contrast', () => {
  for (const remove of [true, false]) {
    expect(BREAK_IT.evaluate({ early: true, remove }).metrics[1]!.value).toBe(50);
    expect(BREAK_IT.evaluate({ early: false, remove }).metrics[1]!.value).toBe(remove ? 0 : 100);
  }
});

it('preserves the middle probabilities and changes the final comparison', () => {
  for (let degrees = 0; degrees <= 360; degrees += 45) {
    const { table, visual } = EXPERIMENT.evaluate({ degrees });
    if (visual?.kind !== 'distribution') throw new Error('Expected the readout chart');
    expect(table!.rows[0]!.cells.slice(1)).toEqual(['50%', '50%']);
    expect(table!.rows[1]!.cells.slice(1)).toEqual(['50%', '50%']);
    expect(table!.rows[2]!.cells.slice(1)).toEqual(visual.bars.map(bar => bar.percent + '%'));
  }
});
