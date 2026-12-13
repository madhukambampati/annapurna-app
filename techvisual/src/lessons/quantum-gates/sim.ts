import type { ControlSpec, Outcome, PanelModel } from '../../lesson-kit/model';

// All three gates in this exercise preserve real amplitudes.
type State = [zero: number, one: number];
const round = (n: number) => Number(n.toFixed(3));

function apply([a, b]: State, gate: string): State {
  if (gate === 'X') return [b, a];
  if (gate === 'H') return [(a + b) / Math.SQRT2, (a - b) / Math.SQRT2];
  return [a, b];
}

function circuit(input: State, first: string, second: string, repair = false): Outcome {
  const middle = apply(input, first);
  const final = apply(middle, second);
  const one = round(final[1] ** 2 * 100);
  const pass = repair ? one === 0 : one === 50;
  return {
    visual: { kind: 'distribution', bars: [
      { label: 'P(0)', percent: 100 - one }, { label: 'P(1)', percent: one },
    ] },
    status: pass ? 'ok' : repair ? 'overloaded' : 'busy',
    statusKey: repair ? pass ? 'break.undone' : 'break.changed' : pass ? 'exp.equal' : 'exp.definite',
    vars: { one },
    metrics: [{ labelKey: 'zero', value: 100 - one }, { labelKey: 'one', value: one }],
    table: {
      headKeys: ['stage', 'amp0', 'amp1'],
      rows: [input, middle, final].map(([a, b], i) => ({
        cells: [['@start', '1 · ' + first, '2 · ' + second][i]!, round(a), round(b)],
      })),
    },
  };
}

const choose = (id: string, initial: string): ControlSpec => ({
  kind: 'choice', id, initial, labelKey: id,
  options: ['I', 'X', 'H'].map(value => ({ value, labelKey: 'gate.' + value })),
});

export const EXPERIMENT: PanelModel = {
  testId: 'quantum-gates-exp',
  controls: [
    { kind: 'toggle', id: 'input', labelKey: 'exp.input', initial: false },
    choose('first', 'H'), choose('second', 'I'),
  ],
  evaluate: ({ input, first, second }) => circuit(input ? [0, 1] : [1, 0], String(first), String(second)),
};

export const BREAK_IT: PanelModel = {
  testId: 'quantum-gates-break', controls: [choose('second', 'X')],
  evaluate: ({ second }) => circuit([1, 0], 'X', String(second), true),
};
