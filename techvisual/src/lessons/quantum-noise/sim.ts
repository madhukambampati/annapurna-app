import type { PanelModel } from '../../lesson-kit/model';

const percent = (p: number) => Number((p * 100).toFixed(3));

export const EXPERIMENT: PanelModel = {
  testId: 'quantum-noise-exp',
  controls: [
    { kind: 'slider', id: 'rate', labelKey: 'exp.rate', min: 0, max: 100, step: 5, initial: 10, unitKey: 'pct' },
    { kind: 'toggle', id: 'shared', labelKey: 'exp.shared', initial: false },
  ],
  evaluate({ rate, shared }) {
    const p = Number(rate) / 100;
    const q = 1 - p;
    // Distribution of the number of wrong bits, from zero to three.
    const distribution = shared ? [q, 0, 0, p] : [q ** 3, 3 * p * q ** 2, 3 * p ** 2 * q, p ** 3];
    const vote = percent(distribution[2]! + distribution[3]!);
    const single = percent(p);
    return {
      visual: { kind: 'distribution', bars: [
        { label: '@single', percent: single }, { label: '@vote', percent: vote },
      ] },
      status: vote < single ? 'ok' : vote === single ? 'busy' : 'overloaded',
      statusKey: vote < single ? 'exp.better' : vote === single ? 'exp.same' : 'exp.worse',
      vars: { single, vote },
      metrics: [{ labelKey: 'single', value: single }, { labelKey: 'vote', value: vote }],
      table: {
        headKeys: ['errors', 'chance', 'decision'],
        rows: distribution.map((probability, count) => ({
          cells: [count, percent(probability) + '%', count < 2 ? '@right' : '@wrong'],
        })),
      },
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'quantum-noise-break',
  controls: ['first', 'second', 'third'].map((id, i) => ({
    kind: 'toggle', id, labelKey: 'break.' + id, initial: i === 0,
  })),
  evaluate({ first, second, third }) {
    const received = [first, second, third].map(Number);
    const errors = received.reduce((total, n) => total + n, 0);
    const decoded = Number(errors >= 2);
    return {
      visual: { kind: 'slots', frames: [
        { label: '@received', values: received, selected: received.flatMap((bit, i) => bit === decoded ? [i] : []) },
        { label: '@decoded', values: [decoded] },
      ] },
      status: decoded ? 'overloaded' : 'ok',
      statusKey: decoded ? 'break.failed' : 'break.recovered',
      vars: { errors },
      metrics: [
        { labelKey: 'received', value: received.join('') },
        { labelKey: 'decoded', value: decoded },
      ],
      table: {
        headKeys: ['pair', 'disagree'],
        rows: [
          { cells: ['1 / 2', Number(first !== second)] },
          { cells: ['2 / 3', Number(second !== third)] },
        ],
      },
    };
  },
};
