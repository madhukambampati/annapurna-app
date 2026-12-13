import type { Outcome, PanelModel } from '../../lesson-kit/model';

function recombine(degrees: number, earlyRead: boolean): Outcome {
  // H → phase → H. The two routes add for 0 and subtract for 1.
  // Reading between the H gates removes the interference term.
  const contrast = earlyRead ? 0 : Math.cos(degrees * Math.PI / 180);
  const zero = Number((50 * (1 + contrast)).toFixed(1));
  const one = Number((100 - zero).toFixed(1));
  return {
    visual: { kind: 'distribution', bars: [
      { label: 'P(0)', percent: zero }, { label: 'P(1)', percent: one },
    ] },
    status: earlyRead ? 'overloaded' : one === 100 ? 'ok' : 'busy',
    statusKey: earlyRead ? 'break.early' : one === 100 ? 'exp.one' : 'exp.other',
    vars: { one },
    metrics: [{ labelKey: 'zero', value: zero }, { labelKey: 'one', value: one }],
    table: {
      headKeys: ['stage', 'read0', 'read1'],
      rows: [
        { cells: ['@prepare', '50%', '50%'] },
        { cells: ['@phase', '50%', '50%'] },
        { cells: ['@final', zero + '%', one + '%'] },
      ],
    },
  };
}

export const EXPERIMENT: PanelModel = {
  testId: 'quantum-interference-exp',
  controls: [
    { kind: 'slider', id: 'degrees', labelKey: 'exp.phase', min: 0, max: 360, step: 45, initial: 180, unitKey: 'angle' },
  ],
  evaluate: ({ degrees }) => recombine(Number(degrees), false),
};

export const BREAK_IT: PanelModel = {
  testId: 'quantum-interference-break',
  controls: [
    { kind: 'toggle', id: 'early', labelKey: 'break.measure', initial: false },
    { kind: 'toggle', id: 'remove', labelKey: 'break.remove', initial: false },
  ],
  evaluate: ({ early, remove }) => recombine(remove ? 0 : 180, !!early),
};
