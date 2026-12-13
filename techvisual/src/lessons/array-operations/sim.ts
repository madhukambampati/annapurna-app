import type { Outcome, PanelModel } from '../../lesson-kit/model';

const tickets = [12, 24, 36, 48];
const incoming = 99;

export function insert(index: number, overwrite = false) {
  const values = [...tickets];
  if (!Number.isInteger(index) || index < 0 || index > values.length) throw new RangeError('Invalid insertion index');
  const moves = tickets.length - index;
  for (let step = 0; step < moves; step++) {
    // The faulty version overwrites the next unread value.
    const source = overwrite ? index + step : tickets.length - 1 - step;
    values[source + 1] = values[source]!;
  }
  values[index] = incoming;
  return { values, moves, lost: tickets.filter(ticket => !values.includes(ticket)) };
}

function positions(values: number[], index: number): Outcome['visual'] {
  const frame = (label: string, row: number[]) => ({
    label, values: [...row, ...Array(5 - row.length).fill('–')], selected: [index],
  });
  return { kind: 'slots', frames: [frame('@before', tickets), frame('@after', values)] };
}

function slots(values: number[], index: number): Outcome['table'] {
  return {
    headKeys: ['index', 'before', 'after'],
    rows: Array.from({ length: tickets.length + 1 }, (_, i) => ({
      cells: [i, tickets[i] ?? '@empty', values[i] ?? '@empty'],
      tone: i === index ? 'info' : tickets[i] !== values[i] ? 'warn' : undefined,
    })),
  };
}

export const EXPERIMENT: PanelModel = {
  testId: 'array-operations-exp',
  controls: [
    { kind: 'choice', id: 'operation', labelKey: 'operation', initial: 'insert',
      options: ['insert', 'read', 'remove'].map(value => ({ value, labelKey: value })) },
    { kind: 'slider', id: 'index', labelKey: 'index', min: 0, max: tickets.length, initial: 1 },
  ],
  evaluate({ operation, index }) {
    const i = Number(index);
    const invalid = !Number.isInteger(i) || i < 0 || i > tickets.length || (operation !== 'insert' && i === tickets.length);
    let values = [...tickets];
    let moves = 0;
    if (!invalid && operation === 'insert') {
      const shifted = insert(i);
      values = shifted.values;
      moves = shifted.moves;
    } else if (!invalid && operation === 'remove') {
      values.splice(i, 1);
      moves = tickets.length - i - 1;
    }
    return {
      status: invalid ? 'overloaded' : 'ok',
      statusKey: invalid ? 'outside' : 'result.' + operation,
      vars: { index: i, ticket: tickets[i] ?? incoming, moves },
      metrics: [{ labelKey: 'count', value: values.length }, { labelKey: 'moves', value: moves }],
      visual: positions(values, i),
      table: slots(values, i),
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'array-operations-break',
  controls: [
    { kind: 'toggle', id: 'overwrite', labelKey: 'overwrite', initial: false },
    { kind: 'slider', id: 'index', labelKey: 'index', min: 0, max: tickets.length - 1, initial: 1 },
  ],
  evaluate({ overwrite, index }) {
    const at = Number(index);
    const { values, lost } = insert(at, Boolean(overwrite));
    return {
      status: lost.length ? 'overloaded' : 'ok',
      statusKey: lost.length ? 'lost' : overwrite ? 'single' : 'kept',
      vars: { lost: lost.join(', '), index: at },
      metrics: [
        { labelKey: 'count', value: values.length },
        { labelKey: 'distinct', value: new Set(values).size },
        { labelKey: 'missing', value: lost.length, tone: lost.length ? 'bad' : 'ok' },
      ],
      visual: positions(values, at),
      table: slots(values, at),
    };
  },
};
