/** Fixed-size number types, and names that share one object. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type IntType = 'int8' | 'int16' | 'int32' | 'python';

export const BITS: Record<Exclude<IntType, 'python'>, number> = { int8: 8, int16: 16, int32: 32 };

/** Largest and smallest value a signed type can hold, or undefined for Python's unbounded int. */
export function range(t: IntType): { min: number; max: number } | undefined {
  if (t === 'python') return undefined;
  const half = 2 ** (BITS[t] - 1);
  return { min: -half, max: half - 1 };
}

/** What a variable of type t holds after start + add: two's-complement wrap-around for fixed sizes. */
export function store(t: IntType, value: number): { stored: number; overflow: boolean } {
  const r = range(t);
  if (!r) return { stored: value, overflow: false };
  const size = r.max - r.min + 1;
  const stored = ((((value - r.min) % size) + size) % size) + r.min;
  return { stored, overflow: stored !== value };
}

export const START = 100;

export const EXPERIMENT: PanelModel = {
  testId: 'vars-exp',
  controls: [
    { kind: 'choice', id: 'type', labelKey: 'exp.type', options: (['int8', 'int16', 'int32', 'python'] as const).map((v) => ({ value: v, labelKey: `exp.type.${v}` })), initial: 'int8' },
    { kind: 'slider', id: 'add', labelKey: 'exp.add', min: 0, max: 200, step: 1, initial: 20 },
  ],
  evaluate(x: Inputs): Outcome {
    const t = x.type as IntType;
    const exact = START + (x.add as number);
    const r = range(t);
    const s = store(t, exact);
    return {
      status: s.overflow ? 'overloaded' : 'ok',
      statusKey: s.overflow ? 'exp.status.overflow' : t === 'python' ? 'exp.status.grows' : 'exp.status.fits',
      vars: { exact, stored: s.stored, max: r?.max ?? 0 },
      metrics: [
        { labelKey: 'exp.m.exact', value: exact },
        { labelKey: 'exp.m.stored', value: s.stored, ...(s.overflow ? { tone: 'bad' as const } : {}) },
        { labelKey: 'exp.m.range', value: r ? `${r.min} to ${r.max}` : '@exp.m.unbounded' },
      ],
    };
  },
};

export type Kind = 'number' | 'list';
export type How = 'assign' | 'copy';

/**
 * a = 5 (or [1, 2]); b = a (or a copy); then change b.
 * CPython copy.copy(5) returns the original integer. b += 1 rebinds b without
 * changing it. For a mutable list, b.append(3)
 * changes the list itself, which a also refers to unless b is a copy.
 */
export function aliasing(kind: Kind, how: How, change: boolean) {
  const shared = how === 'assign';
  if (kind === 'number') {
    return { key: change ? 'numberSafe' : 'numberSame', a: '5', b: change ? '6' : '5', same: !change, surprise: false };
  }
  const changed = change ? '[1, 2, 3]' : '[1, 2]';
  return { key: !change ? 'listSame' : shared ? 'listAliased' : 'listCopied', a: shared ? changed : '[1, 2]', b: changed, same: shared, surprise: change && shared };
}

export const BREAK_IT: PanelModel = {
  testId: 'vars-break',
  controls: [
    { kind: 'choice', id: 'kind', labelKey: 'break.kind', options: (['number', 'list'] as const).map((v) => ({ value: v, labelKey: `break.kind.${v}` })), initial: 'list' },
    { kind: 'choice', id: 'how', labelKey: 'break.how', options: (['assign', 'copy'] as const).map((v) => ({ value: v, labelKey: `break.how.${v}` })), initial: 'assign' },
    { kind: 'toggle', id: 'change', labelKey: 'break.change', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const kind = x.kind as Kind;
    const r = aliasing(kind, x.how as How, x.change as boolean);
    return {
      status: r.surprise ? 'overloaded' : 'ok',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.a', value: r.a, ...(r.surprise ? { tone: 'bad' as const } : {}) },
        { labelKey: 'break.m.b', value: r.b },
        { labelKey: 'break.m.same', value: r.same ? '@break.yes' : '@break.no', ...(r.same && kind === 'list' ? { tone: 'warn' as const } : {}) },
      ],
    };
  },
};
