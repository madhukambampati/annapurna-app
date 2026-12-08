/** How drift monitoring and retraining keep a deployed model accurate, and why a model registry makes rollback fast. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** Accuracy of a fraud model months after deployment, as customer behaviour changes. */
export function drift(months: number, monitor: string) {
  const decay = months * 2.5;
  const retrained = monitor === 'retrain';
  const accuracy = Math.round(retrained ? 91 - Math.min(decay, 3) : 91 - decay);
  const noticed = monitor === 'none' ? false : true;
  const key = accuracy >= 85 ? 'healthy' : noticed ? 'alerted' : 'silent';
  return { accuracy, key };
}

/** A new model version performs worse in production. Time to restore the previous one. */
export function rollback(process: string) {
  const minutes = process === 'manual' ? 480 : process === 'registry' ? 15 : 2;
  const key = minutes <= 5 ? 'instant' : minutes <= 30 ? 'quick' : 'slow';
  return { minutes, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'mlops-exp',
  controls: [
    { kind: 'slider', id: 'months', labelKey: 'exp.months', min: 0, max: 12, step: 1, initial: 6, unitKey: 'exp.months.unit' },
    { kind: 'choice', id: 'monitor', labelKey: 'exp.monitor', options: [{ value: 'none', labelKey: 'exp.monitor.none' }, { value: 'alert', labelKey: 'exp.monitor.alert' }, { value: 'retrain', labelKey: 'exp.monitor.retrain' }], initial: 'none' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = drift(x.months as number, x.monitor as string);
    const level = ({'healthy': 'ok', 'alerted': 'busy', 'silent': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.acc', value: r.accuracy, tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'mlops-break',
  controls: [
    { kind: 'choice', id: 'process', labelKey: 'break.process', options: [{ value: 'manual', labelKey: 'break.process.manual' }, { value: 'registry', labelKey: 'break.process.registry' }, { value: 'canary', labelKey: 'break.process.canary' }], initial: 'manual' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = rollback(x.process as string);
    const level = ({'instant': 'ok', 'quick': 'busy', 'slow': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.mins', value: r.minutes, tone: TONE[level] },
      ],
    };
  },
};
