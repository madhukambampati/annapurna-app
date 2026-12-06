/**
 * Requirement: the form accepts ages 18 to 65 inclusive. The implementation
 * has a seeded bug: it checks age < 65, so 65 is wrongly rejected.
 * The break-it panel's implementation also mishandles invalid input.
 */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export const expected = (age: number) => age >= 18 && age <= 65;
export const actual = (age: number) => age >= 18 && age < 65;

export type Technique = 'random' | 'partitions' | 'boundaries' | 'both';

/** Deterministic "random" ages between 0 and 99. */
export function randomAges(n: number): number[] {
  let x = 11;
  return Array.from({ length: n }, () => {
    x = (x * 48271) % 2147483647; // MINSTD generator: repeatable "random" values
    return x % 100;
  });
}

export function casesFor(t: Technique, randomCount: number): number[] {
  if (t === 'random') return randomAges(randomCount);
  if (t === 'partitions') return [10, 40, 80];
  if (t === 'boundaries') return [17, 18, 65, 66];
  return [10, 17, 18, 40, 65, 66, 80];
}

export const EXPERIMENT: PanelModel = {
  testId: 'tdt-exp',
  controls: [
    { kind: 'choice', id: 'technique', labelKey: 'exp.technique', options: (['random', 'partitions', 'boundaries', 'both'] as const).map((v) => ({ value: v, labelKey: `exp.technique.${v}` })), initial: 'random' },
    { kind: 'slider', id: 'randomCount', labelKey: 'exp.randomCount', min: 5, max: 30, step: 5, initial: 5 },
  ],
  evaluate(x: Inputs): Outcome {
    const cases = casesFor(x.technique as Technique, x.randomCount as number);
    const failing = cases.filter((a) => expected(a) !== actual(a));
    const found = failing.length > 0;
    return {
      status: found ? 'ok' : 'busy',
      statusKey: found ? 'exp.status.found' : 'exp.status.missed',
      vars: { n: cases.length },
      metrics: [
        { labelKey: 'exp.m.tests', value: cases.length },
        { labelKey: 'exp.m.failures', value: failing.length, ...(found ? { tone: 'ok' as const } : {}) },
      ],
      table: {
        headKeys: ['exp.col.age', 'exp.col.expected', 'exp.col.actual', 'exp.col.result'],
        rows: cases.slice(0, 12).map((a) => {
          const pass = expected(a) === actual(a);
          return { cells: [a, expected(a) ? '@exp.accept' : '@exp.reject', actual(a) ? '@exp.accept' : '@exp.reject', pass ? '@exp.pass' : '@exp.fail'], ...(pass ? {} : { tone: 'bad' as const }) };
        }),
      },
    };
  },
};

/** Invalid inputs the happy path never tries. Each class hides one bug. */
export const INVALID_CLASSES = ['empty', 'text', 'decimal', 'negative'] as const;
export type InvalidClass = (typeof INVALID_CLASSES)[number];
const BUGGY: Record<InvalidClass, boolean> = { empty: true, text: true, decimal: true, negative: false };

export function negativeTesting(included: Record<InvalidClass, boolean>) {
  const tried = INVALID_CLASSES.filter((c) => included[c]);
  const found = tried.filter((c) => BUGGY[c]);
  const total = INVALID_CLASSES.filter((c) => BUGGY[c]).length;
  return { tried, found, total };
}

export const BREAK_IT: PanelModel = {
  testId: 'tdt-break',
  controls: INVALID_CLASSES.map((c) => ({ kind: 'toggle' as const, id: c, labelKey: `break.${c}`, initial: false })),
  evaluate(x: Inputs): Outcome {
    const r = negativeTesting(Object.fromEntries(INVALID_CLASSES.map((c) => [c, x[c] as boolean])) as Record<InvalidClass, boolean>);
    const key = r.found.length === r.total ? 'all' : r.found.length > 0 ? 'some' : r.tried.length > 0 ? 'noneYet' : 'happyOnly';
    return {
      status: key === 'all' ? 'ok' : key === 'some' ? 'busy' : 'overloaded',
      statusKey: `break.status.${key}`,
      vars: { found: r.found.length, total: r.total },
      metrics: [
        { labelKey: 'break.m.found', value: `${r.found.length} / ${r.total}`, ...(r.found.length < r.total ? { tone: 'warn' as const } : { tone: 'ok' as const }) },
      ],
      events: r.tried.map((c) => ({ key: `break.event.${c}`, tone: BUGGY[c] ? ('bad' as const) : ('ok' as const) })),
    };
  },
};
