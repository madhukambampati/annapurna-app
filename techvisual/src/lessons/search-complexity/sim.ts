import type { Outcome, PanelModel } from '../../lesson-kit/model';

const sorted = [1, 3, 5, 7, 9, 11, 13];
const swapped = [1, 11, 5, 7, 9, 3, 13];

function search(values: number[], target: number, binary: boolean) {
  const rows: NonNullable<Outcome['table']>['rows'] = [];
  const frames = [];
  let left = 0, right = values.length - 1;
  while (left <= right) {
    const index = binary ? Math.floor((left + right) / 2) : left;
    const value = values[index]!;
    const match = value === target;
    const moveRight = !binary || value < target;
    const action = match ? '@exp.stop' : !binary ? '@exp.next' : moveRight ? '@exp.right' : '@exp.left';
    frames.push({
      label: String(value) + (match ? ' = ' : value < target ? ' < ' : ' > ') + target,
      values: values.map((v, i) => i >= left && i <= right ? v : '–'), selected: [index],
    });
    rows.push({ cells: [values.slice(left, right + 1).join(' '), value, action], tone: match ? 'ok' : 'info' });
    if (match) return { index, rows, frames };
    if (moveRight) left = index + 1;
    else right = index - 1;
  }
  return { index: -1, rows, frames };
}

function compare(values: number[], target: number, binary: boolean): Outcome {
  const linearRun = search(values, target, false);
  const binaryRun = search(values, target, true);
  const { index, rows, frames } = binary ? binaryRun : linearRun;
  const missed = index !== linearRun.index;
  return {
    visual: { kind: 'slots', frames },
    status: missed ? 'overloaded' : index < 0 ? 'busy' : 'ok',
    statusKey: missed ? 'break.missed' : index < 0 ? 'exp.absent' : 'exp.found',
    vars: { target, index, count: rows.length },
    metrics: [
      { labelKey: 'exp.linearCount', value: linearRun.rows.length },
      { labelKey: 'exp.binaryCount', value: binaryRun.rows.length },
      { labelKey: 'exp.position', value: index < 0 ? '@exp.none' : index },
    ],
    table: { headKeys: ['exp.remaining', 'exp.read', 'exp.decision'], rows },
  };
}

export const EXPERIMENT: PanelModel = {
  testId: 'search-exp',
  controls: [
    { kind: 'slider', id: 'target', labelKey: 'exp.target', min: 1, max: 14, initial: 11 },
    { kind: 'toggle', id: 'binary', labelKey: 'exp.binary', initial: true },
  ],
  evaluate({ target, binary }) {
    const wanted = typeof target === 'number' && Number.isInteger(target) && target >= 1 && target <= 14 ? target : 11;
    return compare(sorted, wanted, binary === true);
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'search-break',
  controls: [
    { kind: 'toggle', id: 'swap', labelKey: 'break.swap', initial: false },
    { kind: 'toggle', id: 'linear', labelKey: 'break.linear', initial: false },
  ],
  evaluate: ({ swap, linear }) => compare(swap ? swapped : sorted, 11, !linear),
};
