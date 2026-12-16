import { expect, it } from 'vitest';
import en from '../../../content/sampling-and-averages/en.json';
import { resolveFrame } from '../../engine/frame';
import { challengePair } from '../../lesson-kit/beginner/modelChallenge';
import { initialInputs, sampleInputs } from '../../lesson-kit/model';
import { makeText } from '../../lesson-kit/text';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

it('matches the worked example and keeps the middle wait fixed for any allowed delay', () => {
  const start = EXPERIMENT.evaluate(initialInputs(EXPERIMENT));
  expect(start.metrics.map(m => m.value)).toEqual([16, 16, 80]);
  for (let delay = 0; delay <= 60; delay += 5) {
    const run = EXPERIMENT.evaluate({ delay, sixth: false });
    expect(run.metrics.map(m => m.value)).toEqual([16 + delay / 5, 16, 80 + delay]);
    expect(run.visual).toMatchObject({ frames: [
      { values: [18, 12, 20 + delay, 16, 14], selected: [2] },
      { values: [12, 14, 16, 18, 20 + delay], selected: [2] },
    ] });
  }
});

it('marks both middle values in an even list and rounds only the final mean', () => {
  const run = EXPERIMENT.evaluate({ delay: 5, sixth: true });
  expect(run.metrics.map(m => m.value)).toEqual([17.83, 17, 107]);
  expect(run.visual).toMatchObject({ frames: [
    { values: [18, 12, 25, 16, 14, 22] },
    { values: [12, 14, 16, 18, 22, 25], selected: [2, 3] },
  ] });
  expect(run.table?.rows[1]?.cells).toEqual(['@median', '(16 + 18) ÷ 2', 17]);
  expect(EXPERIMENT.evaluate({ delay: 60, sixth: true }).metrics.map(m => m.value)).toEqual([27, 17, 162]);
});

it('shows the direction of selection bias and repairs it by bringing both shifts back', () => {
  for (const days of [1, 10]) {
    const day = BREAK_IT.evaluate({ shift: 'day', days });
    expect(day.statusKey).toBe('break.low');
    expect(day.metrics.map(m => m.value)).toEqual([16, 16, 22, 5 * days]);
    expect(day.table?.rows[1]?.cells).toEqual(['@break.evening', 5 * days, 0, 28]);
    const evening = BREAK_IT.evaluate({ shift: 'evening', days });
    expect(evening.statusKey).toBe('break.high');
    expect(evening.metrics.map(m => m.value)).toEqual([28, 26, 22, 5 * days]);
    const all = BREAK_IT.evaluate({ shift: 'all', days });
    expect(all.status).toBe('ok');
    expect(all.metrics.map(m => m.value)).toEqual([22, 20, 22, 0]);
    expect(all.vars?.count).toBe(10 * days);
  }
  expect(resolveFrame(diagram, 1).nodeStates.n2).toBe('degraded');
  expect(resolveFrame(diagram, 2).nodeStates.n2).toBe('healthy');
});

it('gives reachable workshop targets with all times and counts filled in', () => {
  const text = makeText(en.strings);
  for (const model of [EXPERIMENT, BREAK_IT]) {
    const { first, other } = challengePair(model);
    expect(first.result.status).toBe('ok');
    expect(first.result.metrics).not.toEqual(other.result.metrics);
    expect(model.evaluate(other.inputs)).toEqual(other.result);
    for (const inputs of sampleInputs(model)) {
      const result = model.evaluate(inputs);
      expect(text(result.statusKey, result.vars)).not.toMatch(/[{}]|NaN|undefined/);
      expect(result.table?.rows).toHaveLength(2);
    }
  }
});

it('rejects unrecognised shifts and inputs outside the control ranges', () => {
  for (const delay of [-5, 2, 65, NaN]) expect(() => EXPERIMENT.evaluate({ delay, sixth: false })).toThrow(RangeError);
  for (const days of [0, 0.5, 11]) expect(() => BREAK_IT.evaluate({ shift: 'all', days })).toThrow(RangeError);
  expect(() => BREAK_IT.evaluate({ shift: 'unknown', days: 1 })).toThrow(RangeError);
});
