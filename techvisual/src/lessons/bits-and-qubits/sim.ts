import type { Outcome, PanelModel } from '../../lesson-kit/model';

// A fixed stream lets two learners compare runs. No physical randomness is claimed.
function sample(chance: number, shots: number, repeatRead = false): Outcome {
  let seed = 17;
  const results: number[] = [];
  for (let i = 0; i < shots; i++) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const bit = Number(seed / 2 ** 32 < chance / 100);
    results.push(repeatRead && i > 0 ? results[0]! : bit);
  }
  const ones = results.reduce((total, bit) => total + bit, 0);
  const uncertain = chance > 0 && chance < 100;
  return {
    visual: { kind: 'distribution', bars: [
      { label: 'Initial 0', percent: 100 - chance }, { label: 'Initial 1', percent: chance },
      { label: 'Observed 1', percent: 100 * ones / shots },
    ] },
    status: repeatRead ? 'overloaded' : uncertain ? 'ok' : 'busy',
    statusKey: repeatRead ? 'break.reused' : uncertain ? 'exp.mixed' : 'exp.certain',
    vars: { chance, shots, ones },
    metrics: [
      { labelKey: 'shots', value: shots },
      { labelKey: 'ones', value: ones },
      { labelKey: 'sample', value: results.slice(0, 8).join('') },
    ],
    table: {
      headKeys: ['bit', 'chance', 'count'],
      rows: [
        { cells: [0, (100 - chance) + '%', shots - ones] },
        { cells: [1, chance + '%', ones] },
      ],
    },
  };
}

export const EXPERIMENT: PanelModel = {
  testId: 'bits-and-qubits-exp',
  controls: [
    { kind: 'slider', id: 'chance', labelKey: 'exp.chance', min: 0, max: 100, step: 25, initial: 50, unitKey: 'pct' },
    { kind: 'slider', id: 'shots', labelKey: 'exp.shots', min: 8, max: 128, step: 8, initial: 16 },
  ],
  evaluate: ({ chance, shots }) => sample(Number(chance), Number(shots)),
};

export const BREAK_IT: PanelModel = {
  testId: 'bits-and-qubits-break',
  controls: [
    { kind: 'toggle', id: 'reuse', labelKey: 'break.reuse', initial: false },
    { kind: 'slider', id: 'shots', labelKey: 'exp.shots', min: 8, max: 64, step: 8, initial: 16 },
  ],
  evaluate: ({ reuse, shots }) => sample(50, Number(shots), !!reuse),
};
