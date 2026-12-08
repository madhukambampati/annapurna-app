/** Choosing ETL or ELT for a pipeline, and re-running a failed daily load safely. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** Rows loaded and rework needed when analysts ask for a new column next month. */
export function pipeline(style: string, rawKept: boolean) {
  const hoursToAddColumn = style === 'elt' ? 1 : rawKept ? 4 : 40;
  const key = hoursToAddColumn <= 1 ? 'flexible' : hoursToAddColumn <= 4 ? 'workable' : 'rigid';
  return { hoursToAddColumn, key };
}

/** A daily load of 10,000 rows fails half-way and is re-run. */
export function rerun(mode: string) {
  const rows = mode === 'append' ? 15000 : 10000;
  const duplicates = rows - 10000;
  const key = duplicates > 0 ? 'duplicated' : mode === 'merge' ? 'merged' : 'replaced';
  return { rows, duplicates, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'etl-exp',
  controls: [
    { kind: 'choice', id: 'style', labelKey: 'exp.style', options: [{ value: 'etl', labelKey: 'exp.style.etl' }, { value: 'elt', labelKey: 'exp.style.elt' }], initial: 'etl' },
    { kind: 'toggle', id: 'raw', labelKey: 'exp.raw', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = pipeline(x.style as string, x.raw as boolean);
    const level = ({'flexible': 'ok', 'workable': 'busy', 'rigid': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.hours', value: r.hoursToAddColumn, tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'etl-break',
  controls: [
    { kind: 'choice', id: 'mode', labelKey: 'break.mode', options: [{ value: 'append', labelKey: 'break.mode.append' }, { value: 'replace', labelKey: 'break.mode.replace' }, { value: 'merge', labelKey: 'break.mode.merge' }], initial: 'append' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = rerun(x.mode as string);
    const level = ({'duplicated': 'overloaded', 'replaced': 'ok', 'merged': 'ok'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.rows', value: r.rows, tone: TONE[level] },
        { labelKey: 'break.m.dupes', value: r.duplicates },
      ],
    };
  },
};
