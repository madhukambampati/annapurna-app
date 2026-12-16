import type { Outcome, PanelModel } from '../../lesson-kit/model';

const pct = (value: number) => Number(value.toFixed(2)) + '%';

function rates(a: number, b: number): Outcome['visual'] {
  return { kind: 'distribution', caption: '@chart.title', bars: [
    { label: '@chart.a', percent: a },
    { label: '@chart.b', percent: b },
  ] };
}

// A fixed-horizon, two-sided large-sample interval for two independent
// proportions. All selectable combinations have >= 16 buyers in each arm.
function compare(size: number, bRate: number): Outcome {
  const a = 0.2;
  const b = bRate / 100;
  const difference = bRate - 20;
  const margin = 1.96 * 100 * Math.sqrt((a * (1 - a) + b * (1 - b)) / size);
  const low = difference - margin;
  const high = difference + margin;
  // Judge the full-precision lower limit against the predeclared one-point
  // benefit. Only round when formatting the displayed numbers.
  const clears = low > 1;
  const harm = high < 0;
  const range = low.toFixed(3) + ' to ' + high.toFixed(3);
  return {
    visual: rates(20, bRate),
    status: clears ? 'ok' : harm ? 'overloaded' : 'busy',
    statusKey: clears ? 'exp.clears' : harm ? 'exp.harm' : low > 0 ? 'exp.small' : 'exp.uncertain',
    vars: { range },
    metrics: [
      { labelKey: 'exp.difference', value: difference },
      { labelKey: 'exp.margin', value: Number(margin.toFixed(2)) },
      { labelKey: 'exp.range', value: range },
    ],
    table: {
      headKeys: ['group', 'assigned', 'buyers', 'rate'],
      rows: [
        { cells: ['A', size, size * 20 / 100, '20%'] },
        { cells: ['B', size, size * bRate / 100, pct(bRate)] },
      ],
    },
  };
}

export const EXPERIMENT: PanelModel = {
  testId: 'ab-testing-exp',
  controls: [
    { kind: 'slider', id: 'size', labelKey: 'exp.size', min: 100, initial: 4000, max: 4000, step: 100 },
    { kind: 'slider', id: 'rate', labelKey: 'exp.rate', min: 16, initial: 24, max: 28, step: 1, unitKey: 'pct' },
  ],
  evaluate: ({ size, rate }) => compare(Number(size), Number(rate)),
};

// The assignment ledger and purchase records stay fixed. Only the analyst's
// extract changes. In A, one in five deleted records belongs to a buyer.
// In B, only non-buyers are lost. Matching row counts can hide selection bias.
function audit(lostA: number, lostB: number): Outcome {
  const a = 1000 - lostA;
  const b = 1000 - lostB;
  const buyersA = 200 - lostA / 5;
  const rateB = 100 * 180 / b;
  const intact = lostA + lostB === 0;
  return {
    visual: rates(100 * buyersA / a, rateB),
    status: intact ? 'ok' : 'overloaded',
    statusKey: intact ? 'break.intact' : a === b ? 'break.balanced' : 'break.mismatch',
    vars: { lostA, lostB, rate: pct(rateB) },
    metrics: [
      { labelKey: 'break.missing', value: lostA + lostB },
      { labelKey: 'break.apparent', value: Number((rateB - 20).toFixed(2)) },
      { labelKey: 'break.complete', value: -2 },
    ],
    table: {
      headKeys: ['group', 'assigned', 'retained', 'buyers', 'rate'],
      rows: [
        { cells: ['A', 1000, a, buyersA, '20%'] },
        { cells: ['B', 1000, b, 180, pct(rateB)] },
      ],
    },
  };
}

export const BREAK_IT: PanelModel = {
  testId: 'ab-testing-break',
  controls: [
    { kind: 'slider', id: 'lostA', labelKey: 'break.lostA', min: 0, initial: 0, max: 500, step: 100 },
    { kind: 'slider', id: 'lostB', labelKey: 'break.lostB', min: 0, initial: 0, max: 500, step: 100 },
  ],
  evaluate: ({ lostA, lostB }) => audit(Number(lostA), Number(lostB)),
};
