/**
 * Incident lab: the checkout error rate jumped after a deploy. The learner
 * triages with alerts and metrics, posts a status update, gathers evidence
 * from logs, traces and the deploy history, mitigates with a rollback and
 * names the root cause. Time is in minutes and moves only with `sleep`.
 */
import { parseArgs } from '../../platform/terminal/terminal';
import { fail, flagsOnlyError, has, note, ok, unknownCommand } from '../shared/kit';
import type { LabSim, LabStep } from '../shared/labSim';

/** Minutes after 14:00. */
export const DEPLOY_AT = 2;
const START = 20;
const ROLLOUT_MIN = 3;

export interface IncidentWorld {
  now: number;
  /** Minute the rollback finished rolling out, or null. */
  rolledBackAt: number | null;
  checkoutReplicas: number;
  statusPosts: string[];
  rootCause: string | null;
  events: string[];
}

export const initialIncident = (): IncidentWorld => ({ now: START, rolledBackAt: null, checkoutReplicas: 4, statusPosts: [], rootCause: null, events: [] });

/** Clock time for a minute offset from 14:00 (negative offsets are before 14:00). */
export const fmt = (m: number) => {
  const t = 14 * 60 + m;
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

/** Checkout 5xx rate (%) at minute m. */
export function errorRate(w: IncidentWorld, m: number): number {
  if (m < DEPLOY_AT) return 0.2;
  if (w.rolledBackAt !== null && m >= w.rolledBackAt) return 0.3;
  if (w.rolledBackAt !== null && m >= w.rolledBackAt - ROLLOUT_MIN) return 6.1; // half the pods rolled back
  return 12.4;
}
const checkoutP95 = (w: IncidentWorld, m: number) => (errorRate(w, m) > 1 ? 210 : 530);
const TAX_P95 = 470;

function metrics(w: IncidentWorld, argv: string[]): LabStep<IncidentWorld> {
  const svc = argv[1];
  const rows: string[] = [];
  const from = Math.max(-10, w.now - 30);
  for (let m = from - (((from % 5) + 5) % 5); m <= w.now; m += 5) {
    if (svc === 'checkout') rows.push(`${fmt(m).padEnd(6)} ${String(errorRate(w, m).toFixed(1) + '%').padStart(6)} ${String(checkoutP95(w, m) + 'ms').padStart(7)}   ${m >= DEPLOY_AT && (w.rolledBackAt === null || m < w.rolledBackAt) ? 'v2.4.0' : 'v2.3.9'}`);
    else if (svc === 'tax-service') rows.push(`${fmt(m).padEnd(6)} ${'0.0%'.padStart(6)} ${String(TAX_P95 + (m % 3) * 4 + 'ms').padStart(7)}   v1.9.2`);
  }
  if (svc === 'checkout') return ok(note(w, 'metrics-checkout'), ['checkout  (5-minute buckets)', 'TIME   5xx rate    p95   version', ...rows]);
  if (svc === 'tax-service') return ok(note(w, 'metrics-tax'), ['tax-service  (5-minute buckets)', 'TIME   5xx rate    p95   version', ...rows, 'tax-service latency has been about 470 ms for weeks: it did not change today.']);
  return fail(w, ['usage: metrics checkout | metrics tax-service']);
}

function logs(w: IncidentWorld, argv: string[]): LabStep<IncidentWorld> {
  const { positional, flags, unknown } = parseArgs(argv.slice(1), ['level', 'grep'], []);
  if (positional.length !== 1 || unknown.length || (flags.level !== undefined && flags.level !== 'error')) {
    return fail(w, ['usage: logs checkout|tax-service [--level error] [--grep <text>]']);
  }
  const svc = positional[0];
  const grep = typeof flags.grep === 'string' ? flags.grep.toLowerCase() : null;
  let lines: string[];
  if (svc === 'checkout') {
    const failing = errorRate(w, w.now) > 1;
    lines = failing
      ? [
          `${fmt(w.now)}:02 INFO  POST /checkout 200 188ms order=88412`,
          `${fmt(w.now)}:03 ERROR POST /checkout 502 203ms order=88413 TimeoutError: tax-service did not respond within 200ms trace=7f3a91`,
          `${fmt(w.now)}:05 ERROR POST /checkout 502 201ms order=88415 TimeoutError: tax-service did not respond within 200ms trace=b20c44`,
          `${fmt(w.now)}:07 INFO  POST /checkout 200 176ms order=88416`,
        ]
      : [`${fmt(w.now)}:02 INFO  POST /checkout 200 512ms order=88901`, `${fmt(w.now)}:04 INFO  POST /checkout 200 498ms order=88902`];
  } else if (svc === 'tax-service') {
    lines = [`${fmt(w.now)}:03 INFO  GET /rate?region=GB 200 452ms`, `${fmt(w.now)}:03 WARN  slow query 441ms: SELECT rate FROM tax_rates WHERE region = $1 (sequential scan, 2.1M rows)`, `${fmt(w.now)}:05 INFO  GET /rate?region=DE 200 468ms`];
  } else return fail(w, ['usage: logs checkout|tax-service [--level error] [--grep <text>]']);
  if (flags.level === 'error') lines = lines.filter((l) => l.includes('ERROR'));
  if (grep) lines = lines.filter((l) => l.toLowerCase().includes(grep));
  let world = note(w, `logs-${svc}`);
  if (lines.some((l) => l.includes('TimeoutError'))) world = note(world, 'saw-timeout');
  return ok(world, lines.length ? lines : ['(no matching lines)']);
}

function trace(w: IncidentWorld, id: string | undefined): LabStep<IncidentWorld> {
  if (id !== '7f3a91' && id !== 'b20c44') return fail(w, ['usage: trace <id>   (trace ids appear in the checkout error logs, e.g. trace=7f3a91)']);
  return ok(note(w, 'trace'), [
    `trace ${id}  POST /checkout  total 203ms  ERROR`,
    '├─ checkout   validate cart                      4ms',
    '├─ checkout   GET tax-service /rate?region=GB    200ms  CANCELLED (client timeout 200ms)',
    '│  └─ tax-service  SELECT rate FROM tax_rates     441ms  (still running when checkout gave up)',
    '└─ checkout   return 502 Bad Gateway',
  ]);
}

const DEPLOYS = [
  { at: '14:02 today', svc: 'checkout', ver: 'v2.4.0', by: 'ci (merge of PR #812)', note: 'Refactor HTTP client; lower default outbound timeout from 2000ms to 200ms' },
  { at: '2 days ago', svc: 'tax-service', ver: 'v1.9.2', by: 'ci (merge of PR #455)', note: 'Add DE and FR rates' },
  { at: '5 days ago', svc: 'checkout', ver: 'v2.3.9', by: 'ci (merge of PR #798)', note: 'Copy changes on the payment page' },
];

export const ROOT_CAUSES: Record<string, string> = {
  a: 'tax-service became slower today',
  b: 'checkout v2.4.0 lowered its timeout to 200 ms, below tax-service\'s normal 470 ms p95, so many tax calls are cancelled',
  c: 'checkout does not have enough replicas for the traffic',
  d: 'the tax database is down',
};

const HELP = [
  'Supported commands (simulated):',
  '  alerts                                firing alerts',
  '  metrics checkout | tax-service        error rate and p95 latency, last 30 minutes',
  '  logs <service> [--level error] [--grep <text>]',
  '  trace <id>                            one request across services',
  '  deploys                               recent deployments',
  '  status post "<message>"               update the public status page',
  '  rollback checkout                     redeploy the previous version (v2.3.9)',
  '  scale checkout <n>,  restart checkout',
  '  sleep <minutes>                       let time pass (1-30)',
  '  postmortem                            answer the root-cause question',
];

export function runIncident(w: IncidentWorld, argv: string[]): LabStep<IncidentWorld> {
  const cmd = argv[0];
  if (cmd && ['metrics', 'trace', 'traces', 'rollback', 'restart', 'sleep'].includes(cmd) && argv.length > 2) {
    return fail(w, [cmd + ': unexpected argument. Type help for examples.']);
  }
  if (cmd === 'alerts' || cmd === 'deploys') {
    const error = flagsOnlyError(w, cmd, argv.slice(1));
    if (error) return error;
  }
  switch (cmd) {
    case undefined:
      return ok(w, []);
    case 'help':
      return ok(w, HELP);
    case 'alerts': {
      const firing = errorRate(w, w.now) > 2;
      return ok(note(w, 'alerts'), firing ? ['FIRING  sev2  CheckoutErrorRateHigh  checkout 5xx 12.4% > 2% for 10m  (since 14:05)', '        runbook: https://runbooks.shop.test/checkout-errors'] : ['RESOLVED  CheckoutErrorRateHigh  (checkout 5xx back under 2%)']);
    }
    case 'metrics':
      return metrics(w, argv);
    case 'logs':
      return logs(w, argv);
    case 'trace':
    case 'traces':
      return trace(w, argv[1]);
    case 'deploys':
      return ok(note(w, 'deploys'), ['WHEN          SERVICE      VERSION  BY                     CHANGE', ...DEPLOYS.map((d) => `${d.at.padEnd(13)} ${d.svc.padEnd(12)} ${d.ver.padEnd(8)} ${d.by.padEnd(22)} ${d.note}`)]);
    case 'status': {
      if (argv[1] !== 'post' || !argv[2]) return ok(w, w.statusPosts.length ? w.statusPosts : ['(no status updates yet) Post one with: status post "<message>"']);
      const msg = argv.slice(2).join(' ');
      if (msg.length < 25) return fail(w, ['A status update needs a little more: what users see, that you are working on it, and when the next update comes.']);
      return ok(note({ ...w, statusPosts: [...w.statusPosts, `${fmt(w.now)} ${msg}`] }, 'status-posted'), [`Posted to status.shop.test at ${fmt(w.now)}.`]);
    }
    case 'rollback': {
      if (argv[1] !== 'checkout') return fail(w, ['usage: rollback checkout']);
      if (w.rolledBackAt !== null) return ok(w, ['checkout is already rolled back to v2.3.9.']);
      return ok(note({ ...w, rolledBackAt: w.now + ROLLOUT_MIN }, 'rolled-back'), [`Rolling back checkout to v2.3.9 (rolling update, about ${ROLLOUT_MIN} minutes). Use sleep and metrics checkout to watch it.`]);
    }
    case 'scale': {
      const n = Number(argv[2]);
      if (argv.length !== 3 || argv[1] !== 'checkout' || !Number.isInteger(n) || n < 1 || n > 20) return fail(w, ['usage: scale checkout <1-20>']);
      return ok(note({ ...w, checkoutReplicas: n }, 'scaled'), [`checkout scaled to ${n} replicas. (Watch the error rate: more replicas help with load, not with a timeout that is too short.)`]);
    }
    case 'restart':
      if (argv[1] !== 'checkout') return fail(w, ['usage: restart checkout']);
      return ok(note(w, 'restarted'), ['checkout pods restarted. The new pods run the same version and configuration.']);
    case 'sleep': {
      const m = Number(argv[1]);
      if (!Number.isInteger(m) || m < 1 || m > 30) return fail(w, ['usage: sleep <1-30>   (minutes)']);
      const next = { ...w, now: w.now + m };
      return ok(errorRate(next, next.now) < 1 ? note(next, 'recovered') : next, [`(${m} simulated minute${m > 1 ? 's' : ''} pass. It is now ${fmt(next.now)}. checkout 5xx: ${errorRate(next, next.now).toFixed(1)}%)`]);
    }
    case 'postmortem': {
      if (argv[1] === 'answer') {
        const a = (argv[2] ?? '').toLowerCase();
        if (argv.length !== 3 || !Object.hasOwn(ROOT_CAUSES, a)) return fail(w, ['usage: postmortem answer a|b|c|d']);
        if (a !== 'b') {
          const why: Record<string, string> = { a: 'metrics tax-service shows the same ~470 ms for weeks.', c: 'the errors are timeouts at 200 ms, not overload; scaling does not change them.', d: 'tax-service answers every request, slowly; its error rate is 0%.' };
          return fail(note({ ...w, rootCause: a }, 'wrong-cause'), [`Not supported by the evidence: ${why[a]}`]);
        }
        return ok(note({ ...w, rootCause: a }, 'root-cause'), ['Correct. Blameless summary: a refactor lowered the default outbound timeout to 200 ms; nothing checked it against tax-service\'s real latency.', 'Actions: set the tax call timeout from measured p99 plus margin, add an index on tax_rates(region), and alert on client timeouts per dependency.']);
      }
      return ok(w, ['What caused the incident? Answer with postmortem answer <letter>:', ...Object.entries(ROOT_CAUSES).map(([k, v]) => `  ${k}) ${v}`)]);
    }
    default:
      return fail(w, unknownCommand(cmd));
  }
}

export const INCIDENT_SIM: LabSim<IncidentWorld> = {
  initial: initialIncident,
  run: runIncident,
  prompt: () => 'oncall$',
  suggestions: () => ['alerts', 'metrics checkout', 'logs checkout --level error', 'deploys'],
  terminalLabel: 'Simulated on-call terminal',
  banner: ['You are on call. 14:20: your pager went off for the checkout service. Type help for the commands.'],
  simplifications: [
    'Metrics, logs and traces come from a fixed scenario. Real systems have many more signals, and many are noise.',
    'There is one cause. Real incidents often have several contributing factors.',
    'Rollback always works and takes three minutes. Real rollbacks can fail, for example after a database migration.',
    'Commands stand in for tools such as Grafana, Loki or Elasticsearch, Jaeger and your deploy system.',
  ],
  checks: {
    triage: (w) => has(w, 'alerts') && has(w, 'metrics-checkout'),
    communicate: (w) => has(w, 'status-posted'),
    evidence: (w) => has(w, 'saw-timeout') && has(w, 'trace') && has(w, 'deploys'),
    mitigate: (w) => has(w, 'rolled-back') && errorRate(w, w.now) < 1,
    'root-cause': (w) => w.rootCause === 'b',
  },
};
