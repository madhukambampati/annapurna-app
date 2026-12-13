import type { Outcome, PanelModel } from '../../lesson-kit/model';

function greedy(amount: number, coins: number[]) {
  const chosen: number[] = [];
  for (const coin of coins) {
    while (amount >= coin) {
      amount -= coin;
      chosen.push(coin);
    }
  }
  return chosen;
}

function minimum(amount: number, coins: number[], zeroForMissing: boolean) {
  const counts = [0];
  const last = [0];
  const rows: NonNullable<Outcome['table']>['rows'] = [{ cells: [0, '—', 0] }];
  for (let value = 1; value <= amount; value++) {
    let best = Infinity, choice = 0;
    for (const coin of coins) {
      if (coin <= value && counts[value - coin]! + 1 < best) {
        best = counts[value - coin]! + 1;
        choice = coin;
      }
    }
    const missing = best === Infinity;
    counts.push(missing && zeroForMissing ? 0 : best);
    last.push(choice);
    rows.push({
      cells: [value, choice ? choice + ' + ' + (value - choice) : '—', missing && !zeroForMissing ? '@exp.missing' : counts[value]!],
      tone: missing ? zeroForMissing ? 'bad' : 'warn' : 'info',
    });
  }
  const chosen: number[] = [];
  for (let value = amount; last[value]; value -= last[value]!) chosen.push(last[value]!);
  return {
    count: counts[amount]!,
    chosen,
    table: { headKeys: ['exp.amount', 'exp.split', 'exp.count'], rows },
  };
}

export const EXPERIMENT: PanelModel = {
  testId: 'coins-exp',
  controls: [{ kind: 'slider', id: 'amount', labelKey: 'exp.amount', min: 1, max: 12, initial: 6 }],
  evaluate({ amount }): Outcome {
    const target = typeof amount === 'number' && Number.isInteger(amount) && amount >= 1 && amount <= 12 ? amount : 6;
    const coins = [4, 3, 1];
    const quick = greedy(target, coins);
    const best = minimum(target, coins, false);
    const tied = quick.length === best.count;
    return {
      visual: { kind: 'slots', frames: [
        { label: '@exp.greedy', values: quick },
        { label: '@exp.dp', values: best.chosen },
      ] },
      status: tied ? 'ok' : 'busy',
      statusKey: tied ? 'exp.tied' : 'exp.extra',
      vars: { target, greedy: quick.join(' + '), optimum: best.chosen.join(' + ') },
      metrics: [
        { labelKey: 'exp.greedy', value: quick.length },
        { labelKey: 'exp.dp', value: best.count },
        { labelKey: 'exp.saved', value: quick.length - best.count },
      ],
      table: best.table,
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'coins-break',
  controls: [{ kind: 'toggle', id: 'zero', labelKey: 'break.zero', initial: false }],
  evaluate({ zero }): Outcome {
    const result = minimum(5, [4, 3], zero === true);
    const claim = Number.isFinite(result.count);
    return {
      visual: { kind: 'slots', frames: [
        { label: '@exp.amount', values: result.table.rows.map(r => r.cells[0]!) },
        { label: '@exp.count', values: result.table.rows.map(r => r.cells[2] === '@exp.missing' ? '–' : r.cells[2]!), selected: [5] },
      ] },
      status: claim ? 'overloaded' : 'ok',
      statusKey: claim ? 'break.false' : 'break.impossible',
      metrics: [
        { labelKey: 'break.claimed', value: claim ? result.count : '@exp.missing' },
        { labelKey: 'break.actual', value: claim ? result.chosen.reduce((sum, coin) => sum + coin, 0) : '—' },
      ],
      table: result.table,
    };
  },
};
