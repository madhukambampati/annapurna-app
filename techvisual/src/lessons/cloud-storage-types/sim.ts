/** Which storage type fits a workload, and what storage classes and lifecycle rules do to the bill. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** How well each storage type fits a workload, scored 0 to 100. */
const FIT: Record<string, Record<string, number>> = {
  db: { object: 10, block: 95, file: 40 },
  uploads: { object: 95, block: 30, file: 55 },
  shared: { object: 35, block: 15, file: 90 },
};

export function fit(workload: string, storage: string) {
  const score = FIT[workload]?.[storage] ?? 0;
  const key = score >= 80 ? 'goodFit' : score >= 40 ? 'works' : 'poorFit';
  return { score, key };
}

/** 100 TB of logs, read rarely after 30 days. Monthly cost in dollars, at illustrative prices per GB-month. */
export function logCost(storageClass: string, lifecycle: boolean) {
  const price: Record<string, number> = { standard: 0.023, infrequent: 0.0125, archive: 0.002 };
  const p = price[storageClass] ?? 0.023;
  const gb = 100000;
  const monthly = Math.round(lifecycle ? gb * 0.1 * 0.023 + gb * 0.9 * 0.002 : gb * p);
  const key = monthly > 1500 ? 'expensive' : monthly > 500 ? 'moderate' : 'cheap';
  return { monthly, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'storage-exp',
  controls: [
    { kind: 'choice', id: 'workload', labelKey: 'exp.workload', options: [{ value: 'db', labelKey: 'exp.workload.db' }, { value: 'uploads', labelKey: 'exp.workload.uploads' }, { value: 'shared', labelKey: 'exp.workload.shared' }], initial: 'db' },
    { kind: 'choice', id: 'storage', labelKey: 'exp.storage', options: [{ value: 'object', labelKey: 'exp.storage.object' }, { value: 'block', labelKey: 'exp.storage.block' }, { value: 'file', labelKey: 'exp.storage.file' }], initial: 'object' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = fit(x.workload as string, x.storage as string);
    const level = ({'goodFit': 'ok', 'works': 'busy', 'poorFit': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.score', value: r.score, tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'lifecycle-break',
  controls: [
    { kind: 'choice', id: 'cls', labelKey: 'break.cls', options: [{ value: 'standard', labelKey: 'break.cls.standard' }, { value: 'infrequent', labelKey: 'break.cls.infrequent' }, { value: 'archive', labelKey: 'break.cls.archive' }], initial: 'standard' },
    { kind: 'toggle', id: 'lc', labelKey: 'break.lc', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = logCost(x.cls as string, x.lc as boolean);
    const level = ({'expensive': 'overloaded', 'moderate': 'busy', 'cheap': 'ok'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.cost', value: r.monthly, tone: TONE[level] },
      ],
    };
  },
};
