import { expect, it } from 'vitest';
import { challengePair } from '../../lesson-kit/beginner/modelChallenge';
import { initialInputs } from '../../lesson-kit/model';
import { BREAK_IT, EXPERIMENT } from './sim';

const run = (cutoff: number, missCost = 6) => EXPERIMENT.evaluate({ cutoff, missCost });
const counts = (cutoff: number, missCost = 6) => Object.fromEntries(
  run(cutoff, missCost).metrics.map(metric => [metric.labelKey, metric.value]),
);

it('applies an inclusive threshold and checks both sides against the later outcome', () => {
  const table = run(60).table!.rows.map(row => row.cells);
  expect(table).toHaveLength(8);
  expect(table[3]).toEqual(['D', 60, '@yes', '@left', '@hit']);
  expect(table[2]).toEqual(['C', 74, '@yes', '@stayed', '@alarm']);
  expect(table[6]).toEqual(['G', 35, '@no', '@left', '@miss']);
  expect(counts(60)).toEqual({ alerts: 4, precision: '3 / 4', recall: '3 / 4', false: 1, missed: 1, cost: 8 });
});

it('compares the penalty and workload under the assignment’s two cost assumptions', () => {
  expect(counts(30)).toMatchObject({ alerts: 7, precision: '4 / 7', recall: '4 / 4', cost: 6 });
  expect(counts(80)).toMatchObject({ alerts: 2, precision: '2 / 2', recall: '2 / 4', cost: 12 });
  expect(counts(60, 1).cost).toBe(3);
  expect(counts(80, 1).cost).toBe(2);
  expect(run(80).table).toEqual(run(80, 1).table);
});

it('distinguishes an undefined precision from a measured zero recall', () => {
  expect(counts(0)).toMatchObject({ alerts: 8, precision: '4 / 8', recall: '4 / 4', cost: 8 });
  expect(counts(100)).toMatchObject({ alerts: 0, precision: '@noFlags', recall: '0 / 4', cost: 24 });
  const chart = run(100).visual;
  expect(chart?.kind === 'distribution' && chart.bars).toEqual([
    { label: '@share', percent: 0 }, { label: '@recall', percent: 0 },
  ]);
});

it('counts the same eight accounts once at every setting and plots the right denominators', () => {
  for (let cutoff = 0; cutoff <= 100; cutoff += 10) {
    for (let missCost = 1; missCost <= 10; ++missCost) {
      const sample = run(cutoff, missCost);
      const rows = sample.table!.rows.map(row => row.cells);
      const flagged = rows.filter(row => Number(row[1]) >= cutoff);
      const hits = flagged.filter(row => row[3] === '@left').length;
      const bars = sample.visual;
      if (bars?.kind !== 'distribution') throw new Error('Missing validation chart');
      expect(new Set(rows.map(row => row[0])).size).toBe(8);
      expect(bars.bars.find(b => b.label === '@recall')!.percent).toBe(100 * hits / 4);
      if (flagged.length) expect(bars.bars.find(b => b.label === '@precision')!.percent).toBe(100 * hits / flagged.length);
      expect(counts(cutoff, missCost).cost).toBe((4 - hits) * missCost + 2 * (flagged.length - hits));
    }
  }
});

it('marks future data as invalid and repairs without changing the validation outcomes', () => {
  const clean = BREAK_IT.evaluate(initialInputs(BREAK_IT));
  const leaked = BREAK_IT.evaluate({ leak: true });
  expect(leaked.status).toBe('overloaded');
  expect(leaked.statusKey).toBe('break.leaked');
  expect(leaked.metrics.find(m => m.labelKey === 'cost')?.value).toBe(0);
  expect(leaked.table!.rows.map(row => row.cells[3])).toEqual(clean.table!.rows.map(row => row.cells[3]));
  expect(BREAK_IT.evaluate({ leak: false })).toEqual(run(60));
  expect(clean).toEqual(run(60));
});

it('offers reachable, distinct guided targets for both panels', () => {
  for (const panel of [EXPERIMENT, BREAK_IT]) {
    const { first, other } = challengePair(panel);
    expect(first.result.status).toBe('ok');
    expect(other.result.metrics).not.toEqual(first.result.metrics);
    expect(panel.evaluate(other.inputs)).toEqual(other.result);
  }
});
