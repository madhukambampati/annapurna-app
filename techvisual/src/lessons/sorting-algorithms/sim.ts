import type { Outcome, PanelModel } from '../../lesson-kit/model';

const records = ['3A', '3B', '1C', '4D'];

function sort(input: string[], selection: boolean, shiftEquals: boolean): Outcome {
  const values = [...input];
  const rows: NonNullable<Outcome['table']>['rows'] = [];
  let comparisons = 0;
  const frames: { label: string; values: string[]; selected: number[] }[] = [];
  const trace = (pass: number) => {
    const previous = frames.at(-1);
    frames.push({ label: String(pass), values: [...values], selected: previous
      ? values.flatMap((v, i) => v !== previous.values[i] ? [i] : []) : [] });
    rows.push({ cells: [pass, values.join('  '), comparisons] });
  };
  trace(0);
  for (let pass = 1; pass < values.length; pass++) {
    if (selection) {
      const start = pass - 1;
      let min = start;
      for (let i = pass; i < values.length; i++) {
        comparisons++;
        if (values[i]![0]! < values[min]![0]!) min = i;
      }
      [values[start], values[min]] = [values[min]!, values[start]!];
    } else {
      const next = values[pass]!;
      let j = pass;
      while (j > 0) {
        comparisons++;
        const previous = values[j - 1]!;
        if (previous[0]! < next[0]! || (!shiftEquals && previous[0] === next[0])) break;
        values[j] = previous;
        j--;
      }
      values[j] = next;
    }
    trace(pass);
  }
  const stable = values.indexOf('3A') < values.indexOf('3B');
  return {
    visual: { kind: 'slots', frames },
    status: stable ? 'ok' : shiftEquals ? 'overloaded' : 'busy',
    statusKey: stable ? 'exp.stable' : shiftEquals ? 'break.reversed' : 'exp.swapped',
    vars: { comparisons },
    metrics: [
      { labelKey: 'exp.count', value: comparisons },
      { labelKey: 'exp.tie', value: stable ? 'A → B' : 'B → A', tone: stable ? 'ok' : 'warn' },
    ],
    table: { headKeys: ['exp.pass', 'exp.order', 'exp.count'], rows },
  };
}

export const EXPERIMENT: PanelModel = {
  testId: 'sorting-exp',
  controls: [
    { kind: 'toggle', id: 'selection', labelKey: 'exp.selection', initial: false },
    { kind: 'toggle', id: 'ordered', labelKey: 'exp.ordered', initial: false },
  ],
  evaluate: ({ selection, ordered }) => sort(ordered ? ['1C', '3A', '3B', '4D'] : records, selection === true, false),
};

export const BREAK_IT: PanelModel = {
  testId: 'sorting-break',
  controls: [{ kind: 'toggle', id: 'shiftEquals', labelKey: 'break.shift', initial: false }],
  evaluate: ({ shiftEquals }) => sort(records, false, shiftEquals === true),
};
