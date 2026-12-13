import type { Outcome, PanelModel } from '../../lesson-kit/model';

function solve(target: number, canUndo: boolean): Outcome {
  const items = [2, 3, 5];
  const chosen: number[] = [];
  const rows: NonNullable<Outcome['table']>['rows'] = [];
  let calls = 0, undos = 0;
  function visit(index: number, remaining: number): boolean {
    calls++;
    const item = items[index];
    const action = remaining === 0 ? '@exp.match' : item === undefined ? '@exp.dead'
      : item > remaining ? '@exp.skip' : '@exp.take';
    rows.push({ cells: [index, chosen.join(' + ') || '∅', remaining, item ?? '—', action] });
    if (remaining === 0) return true;
    if (item === undefined) return false;
    if (item <= remaining) {
      chosen.push(item);
      if (visit(index + 1, remaining - item)) return true;
      if (!canUndo) return false;
      chosen.pop();
      undos++;
      rows.push({ cells: [index, chosen.join(' + ') || '∅', remaining, item, '@exp.undo'], tone: 'warn' });
    }
    return visit(index + 1, remaining);
  }
  const solved = visit(0, target);
  const answer = solved ? chosen.join(' + ') : '@exp.none';
  return {
    visual: { kind: 'slots', frames: [
      { label: '@exp.chosen', values: items.map(value => chosen.includes(value) ? value : '–') },
      { label: '@exp.remaining', values: rows.map(r => r.cells[2]!) },
    ] },
    status: solved ? 'ok' : canUndo ? 'busy' : 'overloaded',
    statusKey: solved ? 'exp.found' : canUndo ? 'exp.impossible' : 'break.stuck',
    vars: { target, answer },
    metrics: [
      { labelKey: 'exp.answer', value: answer },
      { labelKey: 'exp.calls', value: calls },
      { labelKey: 'exp.undos', value: undos },
    ],
    table: { headKeys: ['exp.depth', 'exp.chosen', 'exp.remaining', 'exp.next', 'exp.action'], rows },
  };
}

export const EXPERIMENT: PanelModel = {
  testId: 'recursion-exp',
  controls: [{ kind: 'slider', id: 'target', labelKey: 'exp.target', min: 1, max: 10, initial: 8 }],
  evaluate({ target }) {
    const amount = typeof target === 'number' && Number.isInteger(target) && target >= 1 && target <= 10 ? target : 8;
    return solve(amount, true);
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'recursion-break',
  controls: [{ kind: 'toggle', id: 'lock', labelKey: 'break.lock', initial: false }],
  evaluate: ({ lock }) => solve(8, !lock),
};
