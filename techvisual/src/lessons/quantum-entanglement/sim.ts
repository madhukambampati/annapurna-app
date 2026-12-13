import type { Outcome, PanelModel } from '../../lesson-kit/model';

// For the ideal Bell state, equal Z/Z or X/X settings always agree.
// Dephasing gives the classical half-00, half-11 mixture, which only agrees in Z/Z.
function compare(agreement: number): Outcome {
  const same = agreement / 2;
  const different = (100 - agreement) / 2;
  const bars = [same, different, different, same].map((percent, i) => ({ label: i.toString(2).padStart(2, '0'), percent }));
  return {
    visual: { kind: 'distribution', bars },
    status: agreement === 100 ? 'ok' : agreement === 0 ? 'overloaded' : 'busy',
    statusKey: agreement === 100 ? 'exp.match' : agreement === 0 ? 'break.opposite' : 'exp.half',
    metrics: [
      { labelKey: 'match', value: agreement },
      { labelKey: 'left', value: same + different },
      { labelKey: 'right', value: same + different },
    ],
    table: {
      headKeys: ['pair', 'chance'],
      rows: bars.map(({ label, percent }) => ({ cells: [label, percent + '%'] })),
    },
  };
}

export const EXPERIMENT: PanelModel = {
  testId: 'quantum-entanglement-exp',
  controls: [
    { kind: 'toggle', id: 'records', labelKey: 'exp.records', initial: false },
    { kind: 'toggle', id: 'leftX', labelKey: 'exp.left', initial: false },
    { kind: 'toggle', id: 'rightX', labelKey: 'exp.right', initial: false },
  ],
  evaluate: ({ records, leftX, rightX }) =>
    compare(leftX === rightX && (!leftX || !records) ? 100 : 50),
};

export const BREAK_IT: PanelModel = {
  testId: 'quantum-entanglement-break',
  controls: [
    { kind: 'toggle', id: 'swap', labelKey: 'break.swap', initial: false },
    { kind: 'toggle', id: 'different', labelKey: 'break.different', initial: false },
  ],
  evaluate: ({ swap, different }) => compare(different ? 50 : swap ? 0 : 100),
};
