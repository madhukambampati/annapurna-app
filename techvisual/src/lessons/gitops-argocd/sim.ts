/** What happens to a manual kubectl change under different Argo CD sync settings, and push versus pull credentials. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** Someone runs kubectl scale to 1 replica during an incident. Argo CD compares the cluster with Git every 3 minutes. */
export function selfHeal(sync: string) {
  const detectedMin = sync === 'none' ? 0 : 3;
  const revertedMin = sync === 'selfHeal' ? 3 : 0;
  const key = sync === 'none' ? 'silentDrift' : sync === 'auto' ? 'outOfSync' : 'healed';
  return { detectedMin, revertedMin, key };
}

/** Push-based CI holds cluster-admin credentials for every cluster; pull-based agents only read Git. */
export function credentials(model: string, clusters: number) {
  const exposed = model === 'push' ? clusters : 0;
  const key = exposed === 0 ? 'pull' : exposed > 2 ? 'manyKeys' : 'someKeys';
  return { exposed, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'gitops-exp',
  controls: [
    { kind: 'choice', id: 'sync', labelKey: 'exp.sync', options: [{ value: 'none', labelKey: 'exp.sync.none' }, { value: 'auto', labelKey: 'exp.sync.auto' }, { value: 'selfHeal', labelKey: 'exp.sync.selfHeal' }], initial: 'none' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = selfHeal(x.sync as string);
    const level = ({'silentDrift': 'overloaded', 'outOfSync': 'busy', 'healed': 'ok'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.detect', value: r.detectedMin },
        { labelKey: 'exp.m.revert', value: r.revertedMin, tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'pushpull-break',
  controls: [
    { kind: 'choice', id: 'model', labelKey: 'break.model', options: [{ value: 'push', labelKey: 'break.model.push' }, { value: 'pull', labelKey: 'break.model.pull' }], initial: 'push' },
    { kind: 'slider', id: 'clusters', labelKey: 'break.clusters', min: 1, max: 10, step: 1, initial: 4 },
  ],
  evaluate(x: Inputs): Outcome {
    const r = credentials(x.model as string, x.clusters as number);
    const level = ({'pull': 'ok', 'someKeys': 'busy', 'manyKeys': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.exposed', value: r.exposed, tone: TONE[level] },
      ],
    };
  },
};
