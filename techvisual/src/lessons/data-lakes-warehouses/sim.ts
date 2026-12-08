/** How file format and partitioning change the data scanned by a query, and why open table formats prevent broken reads. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** Data scanned (GB) by a query for one day and two columns out of 40, over 365 days of 10 GB each. */
export function scan(format: string, partitioned: boolean) {
  const days = partitioned ? 1 : 365;
  const colFraction = format === 'csv' ? 1 : 2 / 40;
  const compression = format === 'csv' ? 1 : 0.25;
  const scannedGb = Math.round(days * 10 * colFraction * compression * 100) / 100;
  const key = scannedGb < 1 ? 'tiny' : scannedGb < 100 ? 'moderate' : 'huge';
  return { scannedGb, key };
}

/** A writer replaces files while analysts are reading. */
export function concurrentWrite(layer: string) {
  const brokenReads = layer === 'files' ? 6 : 0;
  const timeTravel = layer !== 'files';
  const key = brokenReads > 0 ? 'inconsistent' : 'consistent';
  return { brokenReads, timeTravel, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'lake-exp',
  controls: [
    { kind: 'choice', id: 'format', labelKey: 'exp.format', options: [{ value: 'csv', labelKey: 'exp.format.csv' }, { value: 'parquet', labelKey: 'exp.format.parquet' }], initial: 'csv' },
    { kind: 'toggle', id: 'part', labelKey: 'exp.part', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = scan(x.format as string, x.part as boolean);
    const level = ({'tiny': 'ok', 'moderate': 'busy', 'huge': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.gb', value: r.scannedGb, tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'lake-break',
  controls: [
    { kind: 'choice', id: 'layer', labelKey: 'break.layer', options: [{ value: 'files', labelKey: 'break.layer.files' }, { value: 'table', labelKey: 'break.layer.table' }], initial: 'files' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = concurrentWrite(x.layer as string);
    const level = ({'inconsistent': 'overloaded', 'consistent': 'ok'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.broken', value: r.brokenReads, tone: TONE[level] },
        { labelKey: 'break.m.tt', value: r.timeTravel ? '@exp.yes' : '@exp.no' },
      ],
    };
  },
};
