/** Quorum reads and writes across replicas, and what a network partition forces you to choose. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** N replicas, W acknowledgements per write, R replicas per read. Strong reads need R + W > N. Latency is set by the slowest of the replicas you wait for. */
export function quorum(n: number, w: number, r: number) {
  const ww = Math.min(w, n);
  const rr = Math.min(r, n);
  const strong = rr + ww > n;
  const writeMs = 5 + ww * 8;
  const readMs = 5 + rr * 8;
  const tolerates = n - Math.max(ww, rr);
  const key = !strong ? 'stale' : tolerates < 1 ? 'fragile' : 'consistent';
  return { strong, writeMs, readMs, tolerates, key };
}

/** A partition cuts one data centre off. CP systems refuse writes on the minority side; AP systems accept them and must reconcile later. */
export function partition(mode: string, seconds: number) {
  const rejected = mode === 'cp' ? Math.round(seconds * 200) : 0;
  const conflicts = mode === 'ap' ? Math.round(seconds * 3) : 0;
  const key = mode === 'cp' ? (seconds > 0 ? 'unavailable' : 'normal') : conflicts > 0 ? 'divergent' : 'normal';
  return { rejected, conflicts, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'quorum-exp',
  controls: [
    { kind: 'slider', id: 'n', labelKey: 'exp.n', min: 1, max: 7, step: 1, initial: 3 },
    { kind: 'slider', id: 'w', labelKey: 'exp.w', min: 1, max: 7, step: 1, initial: 1 },
    { kind: 'slider', id: 'r', labelKey: 'exp.r', min: 1, max: 7, step: 1, initial: 1 },
  ],
  evaluate(x: Inputs): Outcome {
    const r = quorum(x.n as number, x.w as number, x.r as number);
    const level = ({'consistent': 'ok', 'stale': 'busy', 'fragile': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.strong', value: r.strong ? '@exp.yes' : '@exp.no', tone: TONE[level] },
        { labelKey: 'exp.m.write', value: r.writeMs },
        { labelKey: 'exp.m.read', value: r.readMs },
        { labelKey: 'exp.m.tol', value: r.tolerates },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'partition-break',
  controls: [
    { kind: 'choice', id: 'mode', labelKey: 'break.mode', options: [{ value: 'cp', labelKey: 'break.mode.cp' }, { value: 'ap', labelKey: 'break.mode.ap' }], initial: 'cp' },
    { kind: 'slider', id: 'secs', labelKey: 'break.secs', min: 0, max: 120, step: 10, initial: 30, unitKey: 'break.secs.unit' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = partition(x.mode as string, x.secs as number);
    const level = ({'normal': 'ok', 'unavailable': 'busy', 'divergent': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.rejected', value: r.rejected, tone: TONE[level] },
        { labelKey: 'break.m.conflicts', value: r.conflicts },
      ],
    };
  },
};
