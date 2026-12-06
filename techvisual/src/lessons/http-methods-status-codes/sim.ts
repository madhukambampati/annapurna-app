/** HTTP requests to an orders API: which status, which headers, and whether a retry is safe. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const;
export type Method = (typeof METHODS)[number];
export const SITUATIONS = ['ok', 'notFound', 'invalid', 'noAuth', 'forbidden', 'conflict', 'rateLimited', 'serverError'] as const;
export type Situation = (typeof SITUATIONS)[number];

export const SAFE: Record<Method, boolean> = { GET: true, POST: false, PUT: false, PATCH: false, DELETE: false };
export const IDEMPOTENT: Record<Method, boolean> = { GET: true, POST: false, PUT: true, PATCH: false, DELETE: true };

export function respond(method: Method, situation: Situation): { code: number; headers: [string, string][] } {
  const json: [string, string] = ['Content-Type', 'application/json'];
  switch (situation) {
    case 'ok':
      if (method === 'POST') return { code: 201, headers: [json, ['Location', '/orders/1043']] };
      if (method === 'DELETE') return { code: 204, headers: [] };
      return { code: 200, headers: method === 'GET' ? [json, ['Cache-Control', 'private, max-age=60'], ['ETag', '"a1b2c3"']] : [json] };
    case 'notFound':
      return { code: 404, headers: [json] };
    case 'invalid':
      return { code: method === 'GET' || method === 'DELETE' ? 400 : 422, headers: [json] };
    case 'noAuth':
      return { code: 401, headers: [json, ['WWW-Authenticate', 'Bearer']] };
    case 'forbidden':
      return { code: 403, headers: [json] };
    case 'conflict':
      return { code: 409, headers: [json] };
    case 'rateLimited':
      return { code: 429, headers: [json, ['Retry-After', '30']] };
    case 'serverError':
      return { code: 503, headers: [json, ['Retry-After', '10']] };
  }
}

/** Can the client retry this exact request automatically? */
export function retryable(method: Method, code: number): boolean {
  if (code === 429 || code === 503) return IDEMPOTENT[method];
  return false;
}

export const EXPERIMENT: PanelModel = {
  testId: 'http-exp',
  controls: [
    { kind: 'choice', id: 'method', labelKey: 'exp.method', options: METHODS.map((m) => ({ value: m, labelKey: `exp.method.${m}` })), initial: 'GET' },
    { kind: 'choice', id: 'situation', labelKey: 'exp.situation', options: SITUATIONS.map((s) => ({ value: s, labelKey: `exp.situation.${s}` })), initial: 'ok' },
  ],
  evaluate(x: Inputs): Outcome {
    const m = x.method as Method;
    const r = respond(m, x.situation as Situation);
    const cls = `${Math.floor(r.code / 100)}xx`;
    return {
      status: cls === '2xx' ? 'ok' : cls === '4xx' ? 'busy' : 'overloaded',
      statusKey: `exp.status.${r.code}`,
      metrics: [
        { labelKey: 'exp.m.code', value: r.code, ...(cls === '2xx' ? { tone: 'ok' as const } : cls === '4xx' ? { tone: 'warn' as const } : { tone: 'bad' as const }) },
        { labelKey: 'exp.m.safe', value: SAFE[m] ? '@exp.yes' : '@exp.no' },
        { labelKey: 'exp.m.idempotent', value: IDEMPOTENT[m] ? '@exp.yes' : '@exp.no' },
        { labelKey: 'exp.m.retry', value: retryable(m, r.code) ? '@exp.retryYes' : '@exp.retryNo' },
      ],
      table: { headKeys: ['exp.col.header', 'exp.col.value'], rows: r.headers.length ? r.headers.map(([h, v]) => ({ cells: [h, v] })) : [{ cells: ['—', '@exp.noBody'] }] },
    };
  },
};

export function headerBugs(i: { cachePublic: boolean; corsMissing: boolean; wrongContentType: boolean }) {
  const ev: NonNullable<Outcome['events']> = [];
  let key = 'ok';
  if (i.cachePublic) {
    ev.push({ key: 'break.event.cdnCached', tone: 'bad' });
    key = 'leak';
  }
  if (i.corsMissing) {
    ev.push({ key: 'break.event.cors', tone: 'warn' });
    if (key === 'ok') key = 'cors';
  }
  if (i.wrongContentType) {
    ev.push({ key: 'break.event.contentType', tone: 'warn' });
    if (key === 'ok') key = 'parse';
  }
  if (ev.length === 0) ev.push({ key: 'break.event.clean', tone: 'ok' });
  return { key, events: ev };
}

export const BREAK_IT: PanelModel = {
  testId: 'http-break',
  controls: [
    { kind: 'toggle', id: 'cachePublic', labelKey: 'break.cachePublic', initial: false },
    { kind: 'toggle', id: 'corsMissing', labelKey: 'break.corsMissing', initial: false },
    { kind: 'toggle', id: 'wrongContentType', labelKey: 'break.wrongContentType', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = headerBugs({ cachePublic: x.cachePublic as boolean, corsMissing: x.corsMissing as boolean, wrongContentType: x.wrongContentType as boolean });
    return {
      status: r.key === 'ok' ? 'ok' : r.key === 'leak' ? 'overloaded' : 'busy',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.curl', value: '@break.works' },
        { labelKey: 'break.m.browser', value: r.key === 'ok' ? '@break.works' : '@break.broken', ...(r.key === 'ok' ? {} : { tone: 'bad' as const }) },
      ],
      events: r.events,
    };
  },
};
