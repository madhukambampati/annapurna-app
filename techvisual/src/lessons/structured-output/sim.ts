/**
 * Extracting four fields from an invoice with an LLM, modelled. The invoice
 * is from Acme Tools Ltd, dated 3 November 2026, total €1,234.50.
 * Rates are illustrative of typical behaviour, not measurements of a model.
 */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Instructions = 'vague' | 'specific';
export type OutputMode = 'text' | 'jsonPrompt' | 'schema';

export interface Extraction {
  parsePct: number;
  repeatPct: number;
  fields: { key: string; value: string; ok: boolean }[];
}

export function extract(i: { instructions: Instructions; examples: boolean; output: OutputMode; temperature: number }): Extraction {
  const guided = i.instructions === 'specific' || i.examples;
  const parsePct = i.output === 'text' ? 0 : i.output === 'schema' ? 100 : Math.min(99, Math.round(92 - i.temperature * 20 + (i.examples ? 5 : 0)));
  const fields = [
    { key: 'vendor', value: '"Acme Tools Ltd"', ok: true },
    { key: 'date', value: guided ? '"2026-11-03"' : '"3/11/26"', ok: guided },
    { key: 'total', value: i.instructions === 'specific' || i.output === 'schema' ? '1234.5' : '"1.234,50"', ok: i.instructions === 'specific' || i.output === 'schema' },
    { key: 'currency', value: guided ? '"EUR"' : '"€"', ok: guided },
  ];
  return { parsePct, repeatPct: Math.round(100 - i.temperature * 40), fields };
}

export const EXPERIMENT: PanelModel = {
  testId: 'so-exp',
  controls: [
    { kind: 'choice', id: 'instructions', labelKey: 'exp.instructions', options: [{ value: 'vague', labelKey: 'exp.instructions.vague' }, { value: 'specific', labelKey: 'exp.instructions.specific' }], initial: 'vague' },
    { kind: 'toggle', id: 'examples', labelKey: 'exp.examples', initial: false },
    { kind: 'choice', id: 'output', labelKey: 'exp.output', options: (['text', 'jsonPrompt', 'schema'] as const).map((v) => ({ value: v, labelKey: `exp.output.${v}` })), initial: 'jsonPrompt' },
    { kind: 'slider', id: 'temperature', labelKey: 'exp.temperature', min: 0, max: 1, step: 0.5, initial: 1 },
  ],
  evaluate(x: Inputs): Outcome {
    const r = extract({ instructions: x.instructions as Instructions, examples: x.examples as boolean, output: x.output as OutputMode, temperature: x.temperature as number });
    const correct = r.fields.filter((f) => f.ok).length;
    const key = r.parsePct < 50 ? 'unparseable' : r.parsePct < 99 || correct < 4 ? 'fragile' : 'reliable';
    return {
      status: key === 'reliable' ? 'ok' : key === 'fragile' ? 'busy' : 'overloaded',
      statusKey: `exp.status.${key}`,
      vars: { parse: r.parsePct, correct },
      metrics: [
        { labelKey: 'exp.m.parse', value: `${r.parsePct}%`, ...(r.parsePct < 99 ? { tone: r.parsePct < 50 ? ('bad' as const) : ('warn' as const) } : {}) },
        { labelKey: 'exp.m.correct', value: `${correct} / 4`, ...(correct < 4 ? { tone: 'warn' as const } : {}) },
        { labelKey: 'exp.m.repeat', value: `${r.repeatPct}%` },
      ],
      table: {
        headKeys: ['exp.col.field', 'exp.col.value', 'exp.col.ok'],
        rows: r.fields.map((f) => ({ cells: [`@exp.field.${f.key}`, r.parsePct === 0 ? '—' : f.value, f.ok ? '@exp.ok' : '@exp.wrong'], ...(f.ok ? {} : { tone: 'warn' as const }) })),
      },
    };
  },
};

export function failureModes(i: { injection: boolean; delimiters: boolean; maxTokens: number; missingCurrency: boolean; allowNull: boolean }) {
  const ev: NonNullable<Outcome['events']> = [];
  let key = 'ok';
  if (i.maxTokens < 150) {
    ev.push({ key: 'break.event.truncated', tone: 'bad', vars: { tokens: i.maxTokens } });
    key = 'truncated';
  }
  if (i.injection) {
    if (i.delimiters) ev.push({ key: 'break.event.resisted', tone: 'info' });
    else {
      ev.push({ key: 'break.event.injected', tone: 'bad' });
      if (key === 'ok') key = 'injected';
    }
  }
  if (i.missingCurrency) {
    if (i.allowNull) ev.push({ key: 'break.event.nullFlagged', tone: 'ok' });
    else {
      ev.push({ key: 'break.event.invented', tone: 'warn' });
      if (key === 'ok') key = 'invented';
    }
  }
  if (ev.length === 0) ev.push({ key: 'break.event.clean', tone: 'ok' });
  return { key, events: ev };
}

export const BREAK_IT: PanelModel = {
  testId: 'so-break',
  controls: [
    { kind: 'toggle', id: 'injection', labelKey: 'break.injection', initial: false },
    { kind: 'toggle', id: 'delimiters', labelKey: 'break.delimiters', initial: false },
    { kind: 'slider', id: 'maxTokens', labelKey: 'break.maxTokens', min: 50, max: 400, step: 50, initial: 300, unitKey: 'break.tokens' },
    { kind: 'toggle', id: 'missingCurrency', labelKey: 'break.missingCurrency', initial: false },
    { kind: 'toggle', id: 'allowNull', labelKey: 'break.allowNull', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = failureModes({ injection: x.injection as boolean, delimiters: x.delimiters as boolean, maxTokens: x.maxTokens as number, missingCurrency: x.missingCurrency as boolean, allowNull: x.allowNull as boolean });
    return {
      status: r.key === 'ok' ? 'ok' : r.key === 'invented' ? 'busy' : 'overloaded',
      statusKey: `break.status.${r.key}`,
      metrics: [{ labelKey: 'break.m.needed', value: '~180' }, { labelKey: 'break.m.limit', value: x.maxTokens as number, ...((x.maxTokens as number) < 150 ? { tone: 'bad' as const } : {}) }],
      events: r.events,
    };
  },
};
