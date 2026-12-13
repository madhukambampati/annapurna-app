import type { Outcome, PanelModel } from '../../lesson-kit/model';

const counts = [4, 1, 3, 2, 5];

export const EXPERIMENT: PanelModel = {
  testId: 'window-exp',
  controls: [
    { kind: 'slider', id: 'width', labelKey: 'exp.width', min: 1, max: counts.length, initial: 3 },
    { kind: 'slider', id: 'goal', labelKey: 'exp.goal', min: 1, max: 16, initial: 10 },
  ],
  evaluate({ width, goal }): Outcome {
    const size = typeof width === 'number' && Number.isInteger(width) && width >= 1 && width <= counts.length ? width : 3;
    const target = typeof goal === 'number' && Number.isInteger(goal) && goal >= 1 && goal <= 16 ? goal : 10;
    const rows: NonNullable<Outcome['table']>['rows'] = [];
    let total = counts.slice(0, size).reduce((a, b) => a + b, 0);
    let best = total, first = 1;
    for (let i = 0; i + size <= counts.length; i++) {
      const out = counts[i - 1];
      const incoming = counts[i + size - 1]!;
      if (out !== undefined) total = total - out + incoming;
      if (total > best) { best = total; first = i + 1; }
      rows.push({
        cells: [i + 1, counts.slice(i, i + size).join(' + '), out === undefined ? '—' : '−' + out + ' +' + incoming, total],
        tone: total >= target ? 'ok' : 'info',
      });
    }
    const met = best >= target;
    return {
      visual: { kind: 'slots', frames: rows.map((row, index) => ({
        label: String(row.cells[1]) + ' = ' + row.cells[3], values: counts,
        selected: Array.from({ length: size }, (_, j) => index + j),
      })) },
      status: met ? 'ok' : 'busy',
      statusKey: met ? 'exp.met' : 'exp.short',
      vars: { best, first, target },
      metrics: [
        { labelKey: 'exp.best', value: best },
        { labelKey: 'exp.start', value: first },
        { labelKey: 'exp.windows', value: rows.length },
      ],
      table: { headKeys: ['exp.startDay', 'exp.values', 'exp.update', 'exp.total'], rows },
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'window-break',
  controls: [{ kind: 'toggle', id: 'reverse', labelKey: 'break.reverse', initial: false }],
  evaluate({ reverse }): Outcome {
    const values = [1, 2, 3, 4, 5];
    const rows: NonNullable<Outcome['table']>['rows'] = [];
    const frames = [];
    let left = 0, right = values.length - 1;
    while (left < right) {
      const sum = values[left]! + values[right]!;
      const discardLeft = sum < 8 ? !reverse : false;
      const action = sum === 8 ? '@break.match' : discardLeft ? '@break.left' : '@break.right';
      frames.push({ label: values[left]! + ' + ' + values[right]! + ' = ' + sum, values, selected: [left, right] });
      rows.push({ cells: [values.slice(left, right + 1).join(' '), values[left]! + ' + ' + values[right]!, sum, action] });
      if (sum === 8) break;
      if (discardLeft) left++;
      else right--;
    }
    const found = left < right;
    return {
      visual: { kind: 'slots', frames },
      status: found ? 'ok' : 'overloaded',
      statusKey: found ? 'break.found' : 'break.lost',
      metrics: [
        { labelKey: 'break.pairs', value: rows.length },
        { labelKey: 'break.answer', value: found ? values[left]! + ' + ' + values[right]! : '@break.none' },
      ],
      table: { headKeys: ['break.remaining', 'break.ends', 'exp.total', 'break.move'], rows },
    };
  },
};
