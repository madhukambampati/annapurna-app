/** How much of a page different users can complete, and how much automated checks find compared with manual testing. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** A checkout form; can a screen-reader user complete it? */
export function formAccess(markup: string, labels: boolean) {
  const semantic = markup === 'semantic';
  const reachable = semantic ? 100 : markup === 'aria' ? 80 : 30;
  const completion = labels ? reachable : Math.round(reachable * 0.6);
  const key = completion >= 90 ? 'usable' : completion >= 50 ? 'partial' : 'blocked';
  return { completion, key };
}

/** Share of real accessibility issues found by each testing approach. */
export function issuesFound(method: string) {
  const found = method === 'none' ? 0 : method === 'automated' ? 40 : method === 'keyboard' ? 65 : 90;
  const key = found >= 85 ? 'thorough' : found >= 40 ? 'partial' : 'missed';
  return { found, missed: 100 - found, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'a11y-exp',
  controls: [
    { kind: 'choice', id: 'markup', labelKey: 'exp.markup', options: [{ value: 'divs', labelKey: 'exp.markup.divs' }, { value: 'aria', labelKey: 'exp.markup.aria' }, { value: 'semantic', labelKey: 'exp.markup.semantic' }], initial: 'divs' },
    { kind: 'toggle', id: 'labels', labelKey: 'exp.labels', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = formAccess(x.markup as string, x.labels as boolean);
    const level = ({'usable': 'ok', 'partial': 'busy', 'blocked': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.done', value: r.completion, tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'a11y-break',
  controls: [
    { kind: 'choice', id: 'method', labelKey: 'break.method', options: [{ value: 'none', labelKey: 'break.method.none' }, { value: 'automated', labelKey: 'break.method.automated' }, { value: 'keyboard', labelKey: 'break.method.keyboard' }, { value: 'full', labelKey: 'break.method.full' }], initial: 'none' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = issuesFound(x.method as string);
    const level = ({'thorough': 'ok', 'partial': 'busy', 'missed': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.found', value: r.found, tone: TONE[level] },
        { labelKey: 'break.m.missed', value: r.missed },
      ],
    };
  },
};
