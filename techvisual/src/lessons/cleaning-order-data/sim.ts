import type { Outcome, PanelModel, Tone } from '../../lesson-kit/model';

interface Row { id: string; raw: string }
interface Decision { label: string; tone: Tone; amount?: number }

// One final total per order. A later identical receipt here is a confirmed resend.
// Keep the raw text and the reason for each decision, even for rejected rows.
function audit(c: string, conflict: boolean, fillBlank = false, countCopies = false): Outcome {
  const rows: Row[] = [
    { id: 'A', raw: '120' }, { id: 'B', raw: '0' }, { id: 'C', raw: c },
    { id: 'D', raw: '60' }, { id: 'D', raw: conflict ? '90' : '60' },
  ];
  const decisions: Decision[] = rows.map(({ id, raw }, i) => {
    if (rows.some(row => row.id === id && row.raw !== raw)) return { label: '@holdConflict', tone: 'warn' };
    if (raw === '') return fillBlank
      ? { label: '@assumed', tone: 'bad', amount: 0 }
      : { label: '@holdMissing', tone: 'warn' };
    const amount = Number(raw);
    if (!Number.isSafeInteger(amount) || amount < 0) return { label: '@holdInvalid', tone: 'warn' };
    if (rows.findIndex(row => row.id === id) < i) return countCopies
      ? { label: '@recounted', tone: 'bad', amount }
      : { label: '@copy', tone: 'info' };
    return { label: '@accepted', tone: 'ok', amount };
  });
  const included = decisions.flatMap(({ amount }, i) => amount === undefined ? [] : [i]);
  const held = decisions.filter(row => row.tone === 'warn').length;
  const copies = decisions.filter(row => row.tone === 'info').length;
  const subtotal = decisions.reduce((sum, row) => sum + (row.amount ?? 0), 0);
  const count = included.length;
  const average = Math.round(100 * subtotal / count) / 100; // A and B are always present.
  const unsafe = fillBlank || countCopies;
  function resultMessage() {
    if (fillBlank && countCopies) return 'break.both';
    if (fillBlank) return 'break.filled';
    if (countCopies) return 'break.twice';
    if (conflict) return 'exp.conflict';
    if (c === '') return 'exp.missing';
    return held ? 'exp.invalid' : 'exp.clear';
  }
  return {
    status: unsafe ? 'overloaded' : held && (conflict || c !== '') ? 'busy' : 'ok',
    statusKey: resultMessage(),
    vars: { count, subtotal, held, average },
    metrics: [
      { labelKey: 'subtotal', value: subtotal }, { labelKey: 'count', value: count },
      { labelKey: 'average', value: average }, { labelKey: 'held', value: held },
      { labelKey: 'copies', value: copies },
    ],
    visual: {
      kind: 'slots',
      frames: [
        { label: '@receipt', values: rows.map(row => row.id) },
        { label: '@amount', values: rows.map(row => row.raw || '—') },
        { label: '@counted', values: decisions.map(row => row.amount ?? '×'), selected: included },
      ],
    },
    table: {
      headKeys: ['row', 'order', 'amount', 'decision'],
      rows: rows.map(({ id, raw }, i) => ({
        cells: [i + 1, id, raw || '@blank', decisions[i]!.label], tone: decisions[i]!.tone,
      })),
    },
  };
}

export const EXPERIMENT: PanelModel = {
  testId: 'cleaning-order-data-exp',
  controls: [
    { kind: 'choice', id: 'receipt', labelKey: 'exp.receipt', initial: '40', options: [
      { value: '40', labelKey: 'exp.paid' }, { value: '0', labelKey: 'exp.free' },
      { value: 'blank', labelKey: 'blank' }, { value: 'oops', labelKey: 'exp.text' },
    ] },
    { kind: 'toggle', id: 'conflict', labelKey: 'exp.different', initial: false },
  ],
  evaluate: ({ receipt, conflict }) => audit(receipt === 'blank' ? '' : String(receipt), !!conflict),
};

export const BREAK_IT: PanelModel = {
  testId: 'cleaning-order-data-break',
  controls: [
    { kind: 'toggle', id: 'fill', labelKey: 'break.fill', initial: false },
    { kind: 'toggle', id: 'repeat', labelKey: 'break.repeat', initial: false },
  ],
  evaluate: ({ fill, repeat }) => audit('', false, !!fill, !!repeat),
};
