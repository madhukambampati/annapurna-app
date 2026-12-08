/** How long a leaked password database survives cracking, and which tool fits which job. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** A database of 1 million user passwords leaks. Days until 50% are cracked by a GPU rig. */
export function crack(method: string, salted: boolean) {
  const base = method === 'plain' ? 0 : method === 'sha256' ? 0.01 : method === 'aes' ? 0 : 3650;
  const days = method === 'sha256' && !salted ? 0.001 : base;
  const key = method === 'aes' ? 'reversible' : days >= 365 ? 'resistant' : 'cracked';
  return { days, key };
}

/** Which tool fits the job? */
export function fit(job: string, tool: string) {
  const right: Record<string, string> = { passwords: 'slowhash', card: 'encrypt', download: 'hash' };
  const key = right[job] === tool ? 'right' : 'wrong';
  return { key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'hash-exp',
  controls: [
    { kind: 'choice', id: 'method', labelKey: 'exp.method', options: [{ value: 'plain', labelKey: 'exp.method.plain' }, { value: 'aes', labelKey: 'exp.method.aes' }, { value: 'sha256', labelKey: 'exp.method.sha256' }, { value: 'argon2', labelKey: 'exp.method.argon2' }], initial: 'sha256' },
    { kind: 'toggle', id: 'salt', labelKey: 'exp.salt', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = crack(x.method as string, x.salt as boolean);
    const level = ({'cracked': 'overloaded', 'reversible': 'busy', 'resistant': 'ok'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.days', value: r.days, tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'hash-break',
  controls: [
    { kind: 'choice', id: 'job', labelKey: 'break.job', options: [{ value: 'passwords', labelKey: 'break.job.passwords' }, { value: 'card', labelKey: 'break.job.card' }, { value: 'download', labelKey: 'break.job.download' }], initial: 'card' },
    { kind: 'choice', id: 'tool', labelKey: 'break.tool', options: [{ value: 'hash', labelKey: 'break.tool.hash' }, { value: 'slowhash', labelKey: 'break.tool.slowhash' }, { value: 'encrypt', labelKey: 'break.tool.encrypt' }], initial: 'hash' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = fit(x.job as string, x.tool as string);
    const level = ({'right': 'ok', 'wrong': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.fit', value: r.key === 'right' ? '@exp.yes' : '@exp.no', tone: TONE[level] },
      ],
    };
  },
};
