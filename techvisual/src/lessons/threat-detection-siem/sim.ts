/** How log coverage and rule tuning change whether an attack is caught and how many false alarms analysts face. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** A password-spraying attack followed by a suspicious login. */
export function detect(sources: string, threshold: number) {
  const hasAuthLogs = sources !== 'none';
  const hasCloud = sources === 'auth-cloud';
  const caught = hasAuthLogs && threshold <= 20;
  const falseAlarms = hasAuthLogs ? Math.round(400 / threshold) : 0;
  const key = !caught ? 'missed' : falseAlarms > 40 ? 'noisy' : hasCloud ? 'caught' : 'partial';
  return { caught, falseAlarms, key };
}

/** Minutes from alert to containment. */
export function triage(context: string) {
  const minutes = context === 'raw' ? 240 : context === 'enriched' ? 45 : 15;
  const key = minutes <= 20 ? 'fast' : minutes <= 60 ? 'ok' : 'slow';
  return { minutes, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'siem-exp',
  controls: [
    { kind: 'choice', id: 'sources', labelKey: 'exp.sources', options: [{ value: 'none', labelKey: 'exp.sources.none' }, { value: 'auth', labelKey: 'exp.sources.auth' }, { value: 'auth-cloud', labelKey: 'exp.sources.auth-cloud' }], initial: 'auth' },
    { kind: 'slider', id: 'threshold', labelKey: 'exp.threshold', min: 5, max: 50, step: 5, initial: 30, unitKey: 'exp.threshold.unit' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = detect(x.sources as string, x.threshold as number);
    const level = ({'caught': 'ok', 'partial': 'busy', 'noisy': 'busy', 'missed': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.fp', value: r.falseAlarms },
        { labelKey: 'exp.m.caught', value: r.caught ? '@exp.yes' : '@exp.no', tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'siem-break',
  controls: [
    { kind: 'choice', id: 'context', labelKey: 'break.context', options: [{ value: 'raw', labelKey: 'break.context.raw' }, { value: 'enriched', labelKey: 'break.context.enriched' }, { value: 'playbook', labelKey: 'break.context.playbook' }], initial: 'raw' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = triage(x.context as string);
    const level = ({'fast': 'ok', 'ok': 'busy', 'slow': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.mins', value: r.minutes, tone: TONE[level] },
      ],
    };
  },
};
