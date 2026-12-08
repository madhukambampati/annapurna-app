/** Freshness and cost of batch versus streaming, and how late events are handled by windows and watermarks. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** Data freshness and relative cost for a pipeline run every N minutes (0 = streaming). */
export function freshness(intervalMin: number) {
  const latencyMin = intervalMin === 0 ? 0.1 : intervalMin + 5;
  const relativeCost = intervalMin === 0 ? 3 : intervalMin <= 15 ? 2 : 1;
  const key = latencyMin <= 1 ? 'realtime' : latencyMin <= 30 ? 'nearRealtime' : 'stale';
  return { latencyMin, relativeCost, key };
}

/** 1,000 events in a 1-minute window; 8% arrive late by up to 3 minutes. */
export function lateEvents(timeBasis: string, watermarkMin: number) {
  const late = 80;
  const counted = timeBasis === 'processing' ? 920 : watermarkMin >= 3 ? 1000 : Math.round(920 + (late * watermarkMin) / 3);
  const wrong = 1000 - counted + (timeBasis === 'processing' ? 80 : 0);
  const key = wrong === 0 ? 'correct' : timeBasis === 'processing' ? 'misplaced' : 'dropped';
  return { counted, wrong, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'stream-exp',
  controls: [
    { kind: 'slider', id: 'interval', labelKey: 'exp.interval', min: 0, max: 1440, step: 15, initial: 1440, unitKey: 'exp.interval.unit' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = freshness(x.interval as number);
    const level = ({'realtime': 'ok', 'nearRealtime': 'busy', 'stale': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.lat', value: r.latencyMin, tone: TONE[level] },
        { labelKey: 'exp.m.cost', value: r.relativeCost },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'stream-break',
  controls: [
    { kind: 'choice', id: 'basis', labelKey: 'break.basis', options: [{ value: 'processing', labelKey: 'break.basis.processing' }, { value: 'event', labelKey: 'break.basis.event' }], initial: 'processing' },
    { kind: 'slider', id: 'wm', labelKey: 'break.wm', min: 0, max: 3, step: 1, initial: 0, unitKey: 'break.wm.unit' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = lateEvents(x.basis as string, x.wm as number);
    const level = ({'correct': 'ok', 'dropped': 'busy', 'misplaced': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.counted', value: r.counted, tone: TONE[level] },
        { labelKey: 'break.m.wrong', value: r.wrong },
      ],
    };
  },
};
