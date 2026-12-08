/** Round trips and payload for one screen in REST, REST with includes, and GraphQL; and the GraphQL N+1 resolver problem. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Style = 'rest' | 'restInclude' | 'graphql';

/**
 * A phone screen shows a user, their recent orders and each order's product.
 * Plain REST: GET user, GET orders, then one GET per product (6 in parallel). Payloads are full resources.
 */
export function screen(style: Style, orders: number, rttMs: number) {
  const requests = style === 'rest' ? 2 + orders : 1;
  const sequentialRounds = style === 'rest' ? 2 + Math.ceil(orders / 6) : 1;
  const kb = style === 'graphql' ? 0.3 + orders * 0.4 : 2 + orders * (1 + 3);
  const ms = sequentialRounds * rttMs + (style === 'graphql' ? 30 : 0);
  return { requests, kb: Math.round(kb * 10) / 10, ms, key: ms < 500 ? 'fast' : ms < 1500 ? 'slow' : 'verySlow' };
}

export const EXPERIMENT: PanelModel = {
  testId: 'api-style-exp',
  controls: [
    { kind: 'choice', id: 'style', labelKey: 'exp.style', options: [{ value: 'rest', labelKey: 'exp.style.rest' }, { value: 'restInclude', labelKey: 'exp.style.restInclude' }, { value: 'graphql', labelKey: 'exp.style.graphql' }], initial: 'rest' },
    { kind: 'slider', id: 'orders', labelKey: 'exp.orders', min: 1, max: 50, step: 1, initial: 10 },
    { kind: 'slider', id: 'rtt', labelKey: 'exp.rtt', min: 20, max: 300, step: 10, initial: 150, unitKey: 'exp.ms' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = screen(x.style as Style, x.orders as number, x.rtt as number);
    return {
      status: r.key === 'fast' ? 'ok' : r.key === 'slow' ? 'busy' : 'overloaded',
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.requests', value: r.requests },
        { labelKey: 'exp.m.kb', value: r.kb },
        { labelKey: 'exp.m.ms', value: r.ms, tone: r.key === 'fast' ? 'ok' : r.key === 'slow' ? 'warn' : 'bad' },
      ],
    };
  },
};

/** A GraphQL query asks for orders { product }. Without batching, the product resolver runs one database query per order. */
export function resolvers(orders: number, dataLoader: boolean) {
  const queries = dataLoader ? 2 : 1 + orders;
  return { queries, ms: queries * 3, key: queries <= 10 ? 'batched' : queries <= 50 ? 'chatty' : 'nPlusOne' };
}

export const BREAK_IT: PanelModel = {
  testId: 'api-style-break',
  controls: [
    { kind: 'slider', id: 'orders', labelKey: 'break.orders', min: 1, max: 200, step: 1, initial: 100 },
    { kind: 'toggle', id: 'loader', labelKey: 'break.loader', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = resolvers(x.orders as number, x.loader as boolean);
    return {
      status: r.key === 'batched' ? 'ok' : r.key === 'chatty' ? 'busy' : 'overloaded',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.queries', value: r.queries, tone: r.key === 'batched' ? 'ok' : r.key === 'chatty' ? 'warn' : 'bad' },
        { labelKey: 'break.m.ms', value: r.ms },
      ],
    };
  },
};
