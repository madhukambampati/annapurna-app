/** Where container data survives a re-create, and which containers can reach each other. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** A database container writes 500 rows, then is removed and re-created. */
export function storage(kind: string) {
  const survives = kind !== 'container';
  const rows = survives ? 500 : 0;
  const key = kind === 'container' ? 'lost' : kind === 'bind' ? 'keptHost' : 'kept';
  return { rows, survives, key };
}

/** The api container connects to "db:5432". It works only on a shared user-defined network; the default bridge has no name resolution. */
export function reach(network: string, published: boolean) {
  const byName = network === 'userDefined';
  const fromHost = published;
  const key = !byName ? 'noDns' : published ? 'exposed' : 'private';
  return { byName, fromHost, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'volume-exp',
  controls: [
    { kind: 'choice', id: 'kind', labelKey: 'exp.kind', options: [{ value: 'container', labelKey: 'exp.kind.container' }, { value: 'volume', labelKey: 'exp.kind.volume' }, { value: 'bind', labelKey: 'exp.kind.bind' }], initial: 'container' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = storage(x.kind as string);
    const level = ({'lost': 'overloaded', 'kept': 'ok', 'keptHost': 'ok'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.rows', value: r.rows, tone: TONE[level] },
        { labelKey: 'exp.m.survives', value: r.survives ? '@exp.yes' : '@exp.no' },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'network-break',
  controls: [
    { kind: 'choice', id: 'net', labelKey: 'break.net', options: [{ value: 'default', labelKey: 'break.net.default' }, { value: 'userDefined', labelKey: 'break.net.userDefined' }], initial: 'default' },
    { kind: 'toggle', id: 'publish', labelKey: 'break.publish', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const r = reach(x.net as string, x.publish as boolean);
    const level = ({'noDns': 'overloaded', 'exposed': 'busy', 'private': 'ok'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.name', value: r.byName ? '@exp.yes' : '@exp.no', tone: TONE[level] },
        { labelKey: 'break.m.host', value: r.fromHost ? '@exp.yes' : '@exp.no' },
      ],
    };
  },
};
