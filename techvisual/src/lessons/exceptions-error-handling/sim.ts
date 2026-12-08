/** What different error-handling styles do with bad input, and how missing cleanup leaks connections. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Raw = '3' | 'abc' | '-2' | 'empty';
export type Handler = 'none' | 'catchAll' | 'specific';

/** quantity = int(raw) in an order API, with three handling styles. 'specific' also validates qty >= 1. */
export function parseQuantity(raw: Raw, handler: Handler) {
  const notNumber = raw === 'abc' || raw === 'empty';
  if (!notNumber && raw === '3') return { code: 200, key: 'ok', logged: false };
  if (notNumber) {
    if (handler === 'none') return { code: 500, key: 'crash', logged: true };
    if (handler === 'catchAll') return { code: 200, key: 'swallowed', logged: false };
    return { code: 400, key: 'rejected', logged: true };
  }
  // '-2' converts fine; only explicit validation catches it
  return handler === 'specific' ? { code: 400, key: 'rejected', logged: true } : { code: 200, key: 'accepted', logged: false };
}

export const EXPERIMENT: PanelModel = {
  testId: 'exc-exp',
  controls: [
    {
      kind: 'choice', id: 'raw', labelKey: 'exp.raw',
      options: [{ value: '3', labelKey: 'exp.raw.3' }, { value: 'abc', labelKey: 'exp.raw.abc' }, { value: '-2', labelKey: 'exp.raw.neg' }, { value: 'empty', labelKey: 'exp.raw.empty' }],
      initial: 'abc',
    },
    {
      kind: 'choice', id: 'handler', labelKey: 'exp.handler',
      options: [{ value: 'none', labelKey: 'exp.handler.none' }, { value: 'catchAll', labelKey: 'exp.handler.catchAll' }, { value: 'specific', labelKey: 'exp.handler.specific' }],
      initial: 'none',
    },
  ],
  evaluate(x: Inputs): Outcome {
    const r = parseQuantity(x.raw as Raw, x.handler as Handler);
    const good = r.key === 'ok' || r.key === 'rejected';
    return {
      status: good ? 'ok' : 'overloaded',
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.code', value: r.code, tone: r.code === 500 ? 'bad' : 'ok' },
        { labelKey: 'exp.m.user', value: `@exp.user.${r.key}`, tone: good ? 'ok' : 'bad' },
        { labelKey: 'exp.m.logged', value: r.logged ? '@exp.yes' : '@exp.no' },
      ],
    };
  },
};

export const POOL = 20;

/** Each request borrows a database connection; failing requests leak it unless cleanup runs in finally / with. */
export function leaks(requests: number, failPercent: number, cleanup: boolean) {
  const failed = Math.round((requests * failPercent) / 100);
  const leaked = cleanup ? 0 : failed;
  const free = Math.max(0, POOL - leaked);
  return { failed, leaked, free, key: leaked === 0 ? 'clean' : free > 0 ? 'leaking' : 'exhausted' };
}

export const BREAK_IT: PanelModel = {
  testId: 'exc-break',
  controls: [
    { kind: 'slider', id: 'requests', labelKey: 'break.requests', min: 0, max: 200, step: 10, initial: 100 },
    { kind: 'slider', id: 'fail', labelKey: 'break.fail', min: 0, max: 50, step: 5, initial: 10, unitKey: 'break.percent' },
    { kind: 'toggle', id: 'cleanup', labelKey: 'break.cleanup', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = leaks(x.requests as number, x.fail as number, x.cleanup as boolean);
    return {
      status: r.key === 'clean' ? 'ok' : r.key === 'leaking' ? 'busy' : 'overloaded',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.failed', value: r.failed },
        { labelKey: 'break.m.leaked', value: r.leaked, tone: r.leaked ? 'bad' : 'ok' },
        { labelKey: 'break.m.free', value: `${r.free} / ${POOL}`, tone: r.free === 0 ? 'bad' : r.leaked ? 'warn' : 'ok' },
      ],
    };
  },
};
