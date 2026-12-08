/** Matching a symptom to the tool that reveals its cause, and reading free's "available" column. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Problem = 'cpu' | 'mem' | 'disk' | 'inodes';
export type Tool = 'top' | 'free' | 'df' | 'dfi';

/** The tool that shows each problem's cause directly. */
export const RIGHT: Record<Problem, Tool> = { cpu: 'top', mem: 'free', disk: 'df', inodes: 'dfi' };

export const EXPERIMENT: PanelModel = {
  testId: 'res-exp',
  controls: [
    { kind: 'choice', id: 'problem', labelKey: 'exp.problem', options: (['cpu', 'mem', 'disk', 'inodes'] as const).map((v) => ({ value: v, labelKey: `exp.problem.${v}` })), initial: 'disk' },
    { kind: 'choice', id: 'tool', labelKey: 'exp.tool', options: (['top', 'free', 'df', 'dfi'] as const).map((v) => ({ value: v, labelKey: `exp.tool.${v}` })), initial: 'top' },
  ],
  evaluate(x: Inputs): Outcome {
    const p = x.problem as Problem;
    const t = x.tool as Tool;
    const hit = RIGHT[p] === t;
    return {
      status: hit ? 'ok' : 'busy',
      statusKey: hit ? `exp.status.hit.${p}` : 'exp.status.miss',
      metrics: [
        { labelKey: 'exp.m.output', value: `@exp.see.${p}.${t}` },
        { labelKey: 'exp.m.cause', value: hit ? '@exp.yes' : '@exp.no', tone: hit ? 'ok' : 'warn' },
        { labelKey: 'exp.m.better', value: `@exp.tool.${RIGHT[p]}` },
      ],
    };
  },
};

/** An 8 GiB server. The OS needs 0.5 GiB; page cache fills spare memory but is given back on demand. */
export function memory(appGiB: number, heavyReads: boolean, swap: boolean) {
  const total = 8, os = 0.5;
  const used = appGiB + os;
  const cache = heavyReads ? Math.max(0, Math.min(5, total - used - 0.2)) : Math.max(0, Math.min(0.8, total - used - 0.2));
  const free = Math.max(0, total - used - cache);
  const available = Math.max(0, total - used);
  const over = used > total;
  const key = over ? (swap ? 'swapping' : 'oom') : free < 1 && available >= 1 ? 'cacheFine' : available < 1 ? 'tight' : 'ok';
  const r1 = (n: number) => Math.round(n * 10) / 10;
  return { free: r1(free), available: r1(available), cache: r1(cache), swapUsed: over && swap ? r1(used - total) : 0, key };
}

export const BREAK_IT: PanelModel = {
  testId: 'res-break',
  controls: [
    { kind: 'slider', id: 'app', labelKey: 'break.app', min: 1, max: 9, step: 0.5, initial: 3, unitKey: 'break.gib' },
    { kind: 'toggle', id: 'reads', labelKey: 'break.reads', initial: true },
    { kind: 'toggle', id: 'swap', labelKey: 'break.swap', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = memory(x.app as number, x.reads as boolean, x.swap as boolean);
    return {
      status: r.key === 'oom' ? 'overloaded' : r.key === 'swapping' || r.key === 'tight' ? 'busy' : 'ok',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.free', value: r.free, ...(r.free < 1 ? { tone: 'warn' as const } : {}) },
        { labelKey: 'break.m.cache', value: r.cache },
        { labelKey: 'break.m.available', value: r.available, tone: r.available < 1 ? 'bad' : 'ok' },
        { labelKey: 'break.m.swap', value: r.swapUsed, ...(r.swapUsed ? { tone: 'warn' as const } : {}) },
      ],
    };
  },
};
