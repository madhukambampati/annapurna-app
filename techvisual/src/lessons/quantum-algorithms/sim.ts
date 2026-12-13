import type { Outcome, PanelModel } from '../../lesson-kit/model';

// One marked item. All unmarked amplitudes stay equal by symmetry.
// Reflect about the mean after flipping the sign of the marked amplitude.
function search(size: number, rounds: number, mark = true, reflect = true): Outcome {
  let target = 1 / Math.sqrt(size);
  let other = target;
  const rows = [];
  const bars = [];
  for (let step = 0; step <= rounds; step++) {
    if (step > 0) {
      if (mark) target = -target;
      if (reflect) {
        const mean = (target + (size - 1) * other) / size;
        target = 2 * mean - target;
        other = 2 * mean - other;
      }
    }
    const percent = Number((100 * target ** 2).toFixed(2));
    bars.push({ label: String(step), percent });
    rows.push({ cells: [step, Number(target.toFixed(4)), percent + '%'] });
  }
  const chance = Number((target ** 2 * 100).toFixed(2));
  return {
    visual: { kind: 'distribution', bars, caption: '@probability' },
    status: chance >= 90 ? 'ok' : mark && reflect ? 'busy' : 'overloaded',
    statusKey: !mark || !reflect ? 'break.incomplete' : chance >= 90 ? 'exp.high' : 'exp.low',
    vars: { chance },
    metrics: [
      { labelKey: 'chance', value: chance },
      { labelKey: 'calls', value: mark ? rounds : 0 },
      { labelKey: 'guess', value: Number((100 / size).toFixed(2)) },
    ],
    table: { headKeys: ['step', 'target', 'probability'], rows },
  };
}

export const EXPERIMENT: PanelModel = {
  testId: 'quantum-algorithms-exp',
  controls: [
    { kind: 'slider', id: 'bits', labelKey: 'exp.bits', min: 2, max: 5, initial: 2 },
    { kind: 'slider', id: 'rounds', labelKey: 'exp.rounds', min: 0, max: 6, initial: 1 },
  ],
  evaluate: ({ bits, rounds }) => search(2 ** Number(bits), Number(rounds)),
};

export const BREAK_IT: PanelModel = {
  testId: 'quantum-algorithms-break',
  controls: [
    { kind: 'toggle', id: 'skipMark', labelKey: 'break.skipMark', initial: false },
    { kind: 'toggle', id: 'skipMix', labelKey: 'break.skipMix', initial: false },
  ],
  evaluate: ({ skipMark, skipMix }) => search(4, 1, !skipMark, !skipMix),
};
