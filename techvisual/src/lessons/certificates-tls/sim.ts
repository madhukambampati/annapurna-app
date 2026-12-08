/** Whether clients trust a server's certificate, and how renewal settings prevent expiry outages. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** Does a client trust the server certificate? */
export function trust(chain: string, nameMatches: boolean) {
  const trusted = chain === 'full' && nameMatches;
  const failingClients = trusted ? 0 : chain === 'leaf' ? 30 : 100;
  const key = trusted ? 'trusted' : chain === 'self' ? 'untrusted' : !nameMatches ? 'mismatch' : 'incomplete';
  return { failingClients, key };
}

/** Certificates last 90 days. Chance of an expiry outage in a year. */
export function expiry(renewal: string, monitored: boolean) {
  const base = renewal === 'manual' ? 60 : renewal === 'cron' ? 15 : 2;
  const risk = monitored ? Math.round(base / 5) : base;
  const key = risk <= 2 ? 'safe' : risk <= 15 ? 'risky' : 'likely';
  return { risk, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'cert-exp',
  controls: [
    { kind: 'choice', id: 'chain', labelKey: 'exp.chain', options: [{ value: 'self', labelKey: 'exp.chain.self' }, { value: 'leaf', labelKey: 'exp.chain.leaf' }, { value: 'full', labelKey: 'exp.chain.full' }], initial: 'leaf' },
    { kind: 'toggle', id: 'name', labelKey: 'exp.name', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const r = trust(x.chain as string, x.name as boolean);
    const level = ({'trusted': 'ok', 'incomplete': 'busy', 'mismatch': 'overloaded', 'untrusted': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.fail', value: r.failingClients, tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'cert-break',
  controls: [
    { kind: 'choice', id: 'renewal', labelKey: 'break.renewal', options: [{ value: 'manual', labelKey: 'break.renewal.manual' }, { value: 'cron', labelKey: 'break.renewal.cron' }, { value: 'acme', labelKey: 'break.renewal.acme' }], initial: 'manual' },
    { kind: 'toggle', id: 'mon', labelKey: 'break.mon', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = expiry(x.renewal as string, x.mon as boolean);
    const level = ({'likely': 'overloaded', 'risky': 'busy', 'safe': 'ok'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.risk', value: r.risk, tone: TONE[level] },
      ],
    };
  },
};
