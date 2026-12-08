/** How dependency pinning and private registries stop malicious packages, and how signatures and provenance stop tampered images. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** An attacker publishes a public package with the same name as an internal one, at a higher version. */
export function confusion(pinning: string, scoped: boolean) {
  const installed = scoped ? false : pinning === 'ranges';
  const key = scoped ? 'protected' : installed ? 'compromised' : 'pinned';
  return { installed, key };
}

/** A tampered image is pushed to the registry. Does the cluster run it? */
export function deploy(verify: string) {
  const runs = verify === 'none' || verify === 'tag';
  const key = runs ? 'tampered' : verify === 'provenance' ? 'provenance' : 'signed';
  return { runs, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'supply-exp',
  controls: [
    { kind: 'choice', id: 'pinning', labelKey: 'exp.pinning', options: [{ value: 'ranges', labelKey: 'exp.pinning.ranges' }, { value: 'lock', labelKey: 'exp.pinning.lock' }], initial: 'ranges' },
    { kind: 'toggle', id: 'scoped', labelKey: 'exp.scoped', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = confusion(x.pinning as string, x.scoped as boolean);
    const level = ({'compromised': 'overloaded', 'pinned': 'busy', 'protected': 'ok'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.inst', value: r.installed ? '@exp.yes' : '@exp.no', tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'supply-break',
  controls: [
    { kind: 'choice', id: 'verify', labelKey: 'break.verify', options: [{ value: 'none', labelKey: 'break.verify.none' }, { value: 'tag', labelKey: 'break.verify.tag' }, { value: 'sig', labelKey: 'break.verify.sig' }, { value: 'provenance', labelKey: 'break.verify.provenance' }], initial: 'tag' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = deploy(x.verify as string);
    const level = ({'tampered': 'overloaded', 'signed': 'ok', 'provenance': 'ok'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.runs', value: r.runs ? '@exp.yes' : '@exp.no', tone: TONE[level] },
      ],
    };
  },
};
