/** Whether an injection payload succeeds, and whether stored script runs in another user's browser. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** Login form: the attacker enters  ' OR '1'='1  as the username. */
export function sqli(query: string) {
  const rowsReturned = query === 'concat' ? 1200 : 0;
  const key = query === 'concat' ? 'injected' : query === 'escape' ? 'fragile' : 'safe';
  return { rowsReturned, key };
}

/** A comment containing <script> is shown to other users. */
export function xss(encode: boolean, csp: boolean) {
  const runs = !encode && !csp;
  const key = encode && csp ? 'layered' : runs ? 'executed' : 'blocked';
  return { runs, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'sqli-exp',
  controls: [
    { kind: 'choice', id: 'query', labelKey: 'exp.query', options: [{ value: 'concat', labelKey: 'exp.query.concat' }, { value: 'escape', labelKey: 'exp.query.escape' }, { value: 'param', labelKey: 'exp.query.param' }], initial: 'concat' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = sqli(x.query as string);
    const level = ({'injected': 'overloaded', 'fragile': 'busy', 'safe': 'ok'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.rows', value: r.rowsReturned, tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'xss-break',
  controls: [
    { kind: 'toggle', id: 'encode', labelKey: 'break.encode', initial: false },
    { kind: 'toggle', id: 'csp', labelKey: 'break.csp', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = xss(x.encode as boolean, x.csp as boolean);
    const level = ({'executed': 'overloaded', 'blocked': 'busy', 'layered': 'ok'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.runs', value: r.runs ? '@exp.yes' : '@exp.no', tone: TONE[level] },
      ],
    };
  },
};
