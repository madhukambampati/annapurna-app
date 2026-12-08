/** How model choice, context size and caching change cost and latency, and how timeouts and fallbacks keep a feature available. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** A support assistant answering 100,000 questions a month. Prices are illustrative per million tokens. */
export function costLatency(model: string, contextK: number, cache: boolean) {
  const inPrice = model === 'large' ? 5 : 0.5;
  const outPrice = model === 'large' ? 25 : 2.5;
  const cachedShare = cache ? 0.8 : 0;
  const inTokens = contextK * 1000;
  const inCost = (inTokens * (1 - cachedShare) + inTokens * cachedShare * 0.1) / 1e6 * inPrice;
  const outCost = 400 / 1e6 * outPrice;
  const monthly = Math.round((inCost + outCost) * 100000);
  const firstTokenMs = Math.round((model === 'large' ? 700 : 250) + contextK * (cache ? 4 : 20));
  const key = monthly <= 2000 && firstTokenMs <= 800 ? 'efficient' : monthly <= 8000 ? 'pricey' : 'overspend';
  return { monthly, firstTokenMs, key };
}

/** The model provider has an outage for 30 minutes. */
export function outage(handling: string) {
  const answered = handling === 'none' ? 0 : handling === 'retry' ? 10 : 97;
  const key = answered >= 90 ? 'degraded' : answered > 0 ? 'mostly-down' : 'down';
  return { answered, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'llmops-exp',
  controls: [
    { kind: 'choice', id: 'model', labelKey: 'exp.model', options: [{ value: 'large', labelKey: 'exp.model.large' }, { value: 'small', labelKey: 'exp.model.small' }], initial: 'large' },
    { kind: 'slider', id: 'context', labelKey: 'exp.context', min: 2, max: 40, step: 2, initial: 20, unitKey: 'exp.context.unit' },
    { kind: 'toggle', id: 'cache', labelKey: 'exp.cache', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = costLatency(x.model as string, x.context as number, x.cache as boolean);
    const level = ({'efficient': 'ok', 'pricey': 'busy', 'overspend': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.cost', value: r.monthly, tone: TONE[level] },
        { labelKey: 'exp.m.ttft', value: r.firstTokenMs },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'llmops-break',
  controls: [
    { kind: 'choice', id: 'handling', labelKey: 'break.handling', options: [{ value: 'none', labelKey: 'break.handling.none' }, { value: 'retry', labelKey: 'break.handling.retry' }, { value: 'fallback', labelKey: 'break.handling.fallback' }], initial: 'none' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = outage(x.handling as string);
    const level = ({'degraded': 'ok', 'mostly-down': 'busy', 'down': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.ans', value: r.answered, tone: TONE[level] },
      ],
    };
  },
};
