/** How team size and architecture style affect delivery speed and operating cost, and why undocumented decisions get re-argued. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** Deploys per week and monthly running cost for a product, by team size and architecture. */
export function styleFit(style: string, teams: number) {
  const micro = style === 'microservices';
  const deploys = micro ? teams * 6 : Math.round(teams <= 3 ? teams * 5 : 15 - teams);
  const opsCost = micro ? 4000 + teams * 1500 : 2500 + teams * 300;
  const coordination = !micro && teams > 4;
  const key = micro && teams <= 2 ? 'overbuilt' : coordination ? 'bottleneck' : 'fits';
  return { deploys: Math.max(1, deploys), opsCost, key };
}

/** A year later, a new team asks why the system uses a message queue. */
export function decisionMemory(records: string) {
  const hours = records === 'none' ? 30 : records === 'wiki' ? 8 : 1;
  const key = hours <= 2 ? 'known' : hours <= 10 ? 'partial' : 'forgotten';
  return { hours, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'arch-exp',
  controls: [
    { kind: 'choice', id: 'style', labelKey: 'exp.style', options: [{ value: 'monolith', labelKey: 'exp.style.monolith' }, { value: 'microservices', labelKey: 'exp.style.microservices' }], initial: 'microservices' },
    { kind: 'slider', id: 'teams', labelKey: 'exp.teams', min: 1, max: 8, step: 1, initial: 1, unitKey: 'exp.teams.unit' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = styleFit(x.style as string, x.teams as number);
    const level = ({'fits': 'ok', 'overbuilt': 'busy', 'bottleneck': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.deploys', value: r.deploys },
        { labelKey: 'exp.m.cost', value: r.opsCost, tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'arch-break',
  controls: [
    { kind: 'choice', id: 'records', labelKey: 'break.records', options: [{ value: 'none', labelKey: 'break.records.none' }, { value: 'wiki', labelKey: 'break.records.wiki' }, { value: 'adr', labelKey: 'break.records.adr' }], initial: 'none' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = decisionMemory(x.records as string);
    const level = ({'known': 'ok', 'partial': 'busy', 'forgotten': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.hours', value: r.hours, tone: TONE[level] },
      ],
    };
  },
};
