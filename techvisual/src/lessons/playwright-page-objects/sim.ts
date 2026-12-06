/** Locator resilience against UI changes, and the maintenance cost of page objects. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Locator = 'css' | 'text' | 'role' | 'testId';
export type UiChange = 'none' | 'restyle' | 'relabel' | 'duplicate';
export type Match = 'found' | 'ambiguous' | 'broken';

const MATRIX: Record<Locator, Record<UiChange, Match>> = {
  css: { none: 'found', restyle: 'broken', relabel: 'found', duplicate: 'found' },
  text: { none: 'found', restyle: 'found', relabel: 'broken', duplicate: 'ambiguous' },
  role: { none: 'found', restyle: 'found', relabel: 'broken', duplicate: 'found' },
  testId: { none: 'found', restyle: 'found', relabel: 'found', duplicate: 'found' },
};
const CHANGES: UiChange[] = ['none', 'restyle', 'relabel', 'duplicate'];

export const match = (l: Locator, c: UiChange): Match => MATRIX[l][c];
export const survives = (l: Locator) => CHANGES.filter((c) => MATRIX[l][c] === 'found').length;

export const EXPERIMENT: PanelModel = {
  testId: 'pom-exp',
  controls: [
    { kind: 'choice', id: 'locator', labelKey: 'exp.locator', options: (['css', 'text', 'role', 'testId'] as const).map((v) => ({ value: v, labelKey: `exp.locator.${v}` })), initial: 'role' },
    { kind: 'choice', id: 'change', labelKey: 'exp.change', options: CHANGES.map((v) => ({ value: v, labelKey: `exp.change.${v}` })), initial: 'none' },
  ],
  evaluate(x: Inputs): Outcome {
    const l = x.locator as Locator;
    const m = match(l, x.change as UiChange);
    return {
      status: m === 'found' ? 'ok' : m === 'ambiguous' ? 'busy' : 'overloaded',
      statusKey: `exp.status.${m}`,
      metrics: [
        { labelKey: 'exp.m.code', value: `@exp.code.${l}` },
        { labelKey: 'exp.m.survives', value: `${survives(l)} / 4`, ...(survives(l) < 3 ? { tone: 'warn' as const } : { tone: 'ok' as const }) },
      ],
      table: {
        headKeys: ['exp.col.change', 'exp.col.result'],
        rows: CHANGES.map((c) => {
          const r = match(l, c);
          return { cells: [`@exp.change.${c}`, `@exp.match.${r}`], ...(r === 'found' ? { tone: 'ok' as const } : r === 'ambiguous' ? { tone: 'warn' as const } : { tone: 'bad' as const }) };
        }),
      },
    };
  },
};

export function maintenance(i: { pageObjects: boolean; tests: number; sleeps: boolean }) {
  const edits = i.pageObjects ? 1 : i.tests;
  const extraSeconds = i.sleeps ? i.tests * 9 : 0;
  const ev: NonNullable<Outcome['events']> = [{ key: 'break.event.renamed', tone: 'info' }];
  ev.push(i.pageObjects ? { key: 'break.event.oneFile', tone: 'ok' } : { key: 'break.event.scattered', tone: 'bad', vars: { n: i.tests } });
  if (i.sleeps) ev.push({ key: 'break.event.sleeps', tone: 'warn', vars: { s: extraSeconds } }, { key: 'break.event.sleepFlaky', tone: 'warn' });
  const key = edits > 1 ? 'scattered' : i.sleeps ? 'slow' : 'easy';
  return { edits, extraSeconds, key, events: ev };
}

export const BREAK_IT: PanelModel = {
  testId: 'pom-break',
  controls: [
    { kind: 'toggle', id: 'pageObjects', labelKey: 'break.pageObjects', initial: true },
    { kind: 'slider', id: 'tests', labelKey: 'break.tests', min: 5, max: 60, initial: 20 },
    { kind: 'toggle', id: 'sleeps', labelKey: 'break.sleeps', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = maintenance({ pageObjects: x.pageObjects as boolean, tests: x.tests as number, sleeps: x.sleeps as boolean });
    return {
      status: r.key === 'easy' ? 'ok' : r.key === 'slow' ? 'busy' : 'overloaded',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.edits', value: String(r.edits), ...(r.edits > 1 ? { tone: 'bad' as const } : { tone: 'ok' as const }) },
        { labelKey: 'break.m.extra', value: `${r.extraSeconds} s`, ...(r.extraSeconds ? { tone: 'warn' as const } : {}) },
      ],
      events: r.events,
    };
  },
};
