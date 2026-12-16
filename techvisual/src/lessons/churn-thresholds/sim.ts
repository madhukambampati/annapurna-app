import type { Outcome, PanelModel } from '../../lesson-kit/model';

// Day 0 scores and the subsequent 30-day outcomes of a fictional validation set.
// All rows are held out of training. Only the deliberate fault can see the future.
const customers = [
  { id: 'A', score: 92, left: true },
  { id: 'B', score: 82, left: true },
  { id: 'C', score: 74, left: false },
  { id: 'D', score: 60, left: true },
  { id: 'E', score: 51, left: false },
  { id: 'F', score: 43, left: false },
  { id: 'G', score: 35, left: true },
  { id: 'H', score: 21, left: false },
];

const falseAlarmCost = 2;

function compare(cutoff: number, missCost: number, leak = false): Outcome {
  const decisions = customers.map(({ id, score, left }) => {
    const used = leak ? Number(left) * 100 : score;
    return { id, score: used, left, flagged: used >= cutoff };
  });
  const flagged = decisions.filter(row => row.flagged).length;
  const leavers = decisions.filter(row => row.left).length;
  const hits = decisions.filter(row => row.flagged && row.left).length;
  const falseAlarms = flagged - hits;
  const misses = leavers - hits;
  const cost = falseAlarms * falseAlarmCost + misses * missCost;
  const every = flagged === customers.length;
  const none = flagged === 0;
  return {
    visual: {
      kind: 'distribution',
      caption: leak ? '@chart.leaked' : '@chart.valid',
      bars: [
        { label: '@share', percent: 100 * flagged / customers.length },
        // Without flags there is no denominator for precision.
        ...(none ? [] : [{ label: '@precision', percent: 100 * hits / flagged }]),
        { label: '@recall', percent: 100 * hits / leavers },
      ],
    },
    metrics: [
      { labelKey: 'alerts', value: flagged },
      { labelKey: 'precision', value: none ? '@noFlags' : hits + ' / ' + flagged },
      { labelKey: 'recall', value: hits + ' / ' + leavers },
      { labelKey: 'false', value: falseAlarms },
      { labelKey: 'missed', value: misses },
      { labelKey: 'cost', value: cost },
    ],
    table: {
      headKeys: ['account', 'score', 'flag', 'outcome', 'result'],
      rows: decisions.map(({ id, score, left, flagged }) => ({
        cells: [
          id, score, flagged ? '@yes' : '@no', left ? '@left' : '@stayed',
          flagged ? (left ? '@hit' : '@alarm') : (left ? '@miss' : '@clear'),
        ],
        tone: left === flagged ? 'ok' : 'warn',
      })),
    },
    status: leak || none ? 'overloaded' : every ? 'busy' : 'ok',
    statusKey: leak ? 'break.leaked' : none ? 'exp.none' : every ? 'exp.all' : 'exp.split',
    vars: { cutoff, falseAlarms, misses, missCost, cost, falseAlarmCost },
  };
}

export const EXPERIMENT: PanelModel = {
  testId: 'churn-thresholds-exp',
  controls: [
    { kind: 'slider', id: 'cutoff', labelKey: 'exp.cutoff', min: 0, max: 100, initial: 60, step: 10 },
    { kind: 'slider', id: 'missCost', labelKey: 'exp.penalty', min: 1, max: 10, initial: 6 },
  ],
  evaluate: ({ cutoff, missCost }) => compare(Number(cutoff), Number(missCost)),
};

export const BREAK_IT: PanelModel = {
  testId: 'churn-thresholds-break',
  controls: [
    { kind: 'toggle', id: 'leak', labelKey: 'break.leak', initial: false },
  ],
  evaluate: ({ leak }) => compare(60, 6, leak === true),
};
