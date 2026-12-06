/** A shop calls a payment API: retries and idempotency (experiment), timeouts and circuit breakers (break it). */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Failure = 'blip' | 'lostResponse' | 'outage';

/** 1,000 checkouts. blip: 10% of attempts fail before charging. lostResponse: 10% are charged but the reply is lost. */
export function retryOutcome(i: { failure: Failure; retries: number; backoff: boolean; idempotencyKey: boolean }) {
  const n = 1000;
  let succeeded: number;
  let duplicates = 0;
  let attempts: number;
  if (i.failure === 'blip') {
    succeeded = Math.round(n * (1 - Math.pow(0.1, i.retries + 1)));
    attempts = Math.round(n * Array.from({ length: i.retries + 1 }, (_, k) => Math.pow(0.1, k)).reduce((a, b) => a + b, 0));
  } else if (i.failure === 'lostResponse') {
    // The first attempt always charges; the client only sees success if it retries.
    succeeded = i.retries > 0 ? n : Math.round(n * 0.9);
    duplicates = i.retries > 0 && !i.idempotencyKey ? Math.round(n * 0.1) : 0;
    attempts = i.retries > 0 ? Math.round(n * 1.1) : n;
  } else {
    succeeded = 0;
    attempts = n * (i.retries + 1);
  }
  const loadX = attempts / n;
  return { succeeded, duplicates, attempts, loadX, storm: i.failure === 'outage' && i.retries >= 2 && !i.backoff };
}

export const EXPERIMENT: PanelModel = {
  testId: 'retry-exp',
  controls: [
    { kind: 'choice', id: 'failure', labelKey: 'exp.failure', options: (['blip', 'lostResponse', 'outage'] as const).map((v) => ({ value: v, labelKey: `exp.failure.${v}` })), initial: 'blip' },
    { kind: 'slider', id: 'retries', labelKey: 'exp.retries', min: 0, max: 5, initial: 0 },
    { kind: 'toggle', id: 'backoff', labelKey: 'exp.backoff', initial: true },
    { kind: 'toggle', id: 'idempotencyKey', labelKey: 'exp.idempotencyKey', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = retryOutcome({ failure: x.failure as Failure, retries: x.retries as number, backoff: x.backoff as boolean, idempotencyKey: x.idempotencyKey as boolean });
    const key = r.duplicates > 0 ? 'duplicates' : r.storm ? 'storm' : r.succeeded === 1000 ? 'ok' : r.succeeded === 0 ? 'down' : 'failures';
    return {
      status: key === 'ok' ? 'ok' : key === 'failures' || key === 'down' ? 'busy' : 'overloaded',
      statusKey: `exp.status.${key}`,
      vars: { ok: r.succeeded, dup: r.duplicates, load: r.loadX.toFixed(1) },
      metrics: [
        { labelKey: 'exp.m.succeeded', value: `${r.succeeded} / 1000`, ...(r.succeeded < 1000 ? { tone: 'warn' as const } : {}) },
        { labelKey: 'exp.m.duplicates', value: r.duplicates, ...(r.duplicates ? { tone: 'bad' as const } : {}) },
        { labelKey: 'exp.m.load', value: `${r.loadX.toFixed(1)}×`, ...(r.loadX >= 3 ? { tone: 'bad' as const } : {}) },
      ],
    };
  },
};

/** The payment API slows down. The shop has 50 worker threads and receives 20 checkouts a second. */
export function cascade(i: { dependency: 'healthy' | 'slow' | 'down'; timeoutS: number; breaker: boolean; fallback: boolean }) {
  const ev: NonNullable<Outcome['events']> = [];
  // healthy: 200 ms calls. slow: calls hang for 30 s. down: connections are refused at once.
  const held = i.dependency === 'healthy' ? 0.2 : i.dependency === 'down' ? 0.05 : Math.min(30, i.timeoutS);
  let busyThreads = Math.min(50, Math.round(20 * held));
  let key: string;
  if (i.dependency === 'healthy') {
    ev.push({ key: 'break.event.healthy', tone: 'ok' });
    key = 'ok';
  } else if (i.breaker) {
    busyThreads = 1;
    ev.push({ key: 'break.event.opened', tone: 'info' });
    ev.push(i.fallback ? { key: 'break.event.fallback', tone: 'ok' } : { key: 'break.event.fastFail', tone: 'warn' });
    key = i.fallback ? 'degraded' : 'fastFail';
  } else if (i.dependency === 'down') {
    ev.push({ key: 'break.event.refused', tone: 'warn' });
    key = 'errors';
  } else if (busyThreads >= 50) {
    ev.push({ key: 'break.event.threads', tone: 'bad', vars: { s: held } }, { key: 'break.event.everything', tone: 'bad' });
    key = 'cascade';
  } else {
    ev.push({ key: 'break.event.partial', tone: 'warn', vars: { threads: busyThreads } });
    key = 'slowFailures';
  }
  return { key, busyThreads, held: i.breaker && i.dependency !== 'healthy' ? 0 : held, events: ev };
}

export const BREAK_IT: PanelModel = {
  testId: 'retry-break',
  controls: [
    { kind: 'choice', id: 'dependency', labelKey: 'break.dependency', options: (['healthy', 'slow', 'down'] as const).map((v) => ({ value: v, labelKey: `break.dependency.${v}` })), initial: 'healthy' },
    { kind: 'slider', id: 'timeoutS', labelKey: 'break.timeout', min: 1, max: 30, initial: 30, unitKey: 'break.seconds' },
    { kind: 'toggle', id: 'breaker', labelKey: 'break.breaker', initial: false },
    { kind: 'toggle', id: 'fallback', labelKey: 'break.fallback', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = cascade({ dependency: x.dependency as 'healthy' | 'slow' | 'down', timeoutS: x.timeoutS as number, breaker: x.breaker as boolean, fallback: x.fallback as boolean });
    return {
      status: r.key === 'ok' || r.key === 'degraded' ? 'ok' : r.key === 'cascade' ? 'overloaded' : 'busy',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.threads', value: `${r.busyThreads} / 50`, ...(r.busyThreads >= 50 ? { tone: 'bad' as const } : r.busyThreads > 25 ? { tone: 'warn' as const } : {}) },
        { labelKey: 'break.m.held', value: `${r.held} s` },
        { labelKey: 'break.m.otherPages', value: r.key === 'cascade' ? '@break.down' : '@break.up', ...(r.key === 'cascade' ? { tone: 'bad' as const } : {}) },
      ],
      events: r.events,
    };
  },
};
