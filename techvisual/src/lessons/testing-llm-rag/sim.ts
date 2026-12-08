/** Non-determinism in LLM tests, and which kind of check catches which regression. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export const SUITE = 200;

function binom(n: number, k: number) {
  let r = 1;
  for (let i = 1; i <= k; i += 1) r = (r * (n - k + i)) / i;
  return r;
}

/**
 * A correct app passes one run of a test with probability p = 0.95 - 0.25 × temperature.
 * Each test runs `runs` times and passes on a majority. Returns false failures per 200-test CI run.
 */
export function flakiness(temperature: number, runs: number) {
  const p = 0.95 - 0.25 * temperature;
  let fail = 0;
  for (let k = 0; k <= Math.floor(runs / 2); k += 1) fail += binom(runs, k) * p ** k * (1 - p) ** (runs - k);
  const perSuite = Math.round(fail * SUITE * 10) / 10;
  return { singlePass: Math.round(p * 100), failPercent: Math.round(fail * 1000) / 10, perSuite, calls: runs * SUITE, key: perSuite < 1 ? 'stable' : perSuite < 5 ? 'noisy' : 'flaky' };
}

export const EXPERIMENT: PanelModel = {
  testId: 'llmtest-exp',
  controls: [
    { kind: 'slider', id: 'temp', labelKey: 'exp.temp', min: 0, max: 1, step: 0.1, initial: 0.3 },
    { kind: 'choice', id: 'runs', labelKey: 'exp.runs', options: [{ value: '1', labelKey: 'exp.runs.1' }, { value: '3', labelKey: 'exp.runs.3' }, { value: '5', labelKey: 'exp.runs.5' }, { value: '9', labelKey: 'exp.runs.9' }], initial: '1' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = flakiness(x.temp as number, Number(x.runs));
    return {
      status: r.key === 'stable' ? 'ok' : r.key === 'noisy' ? 'busy' : 'overloaded',
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.single', value: `${r.singlePass}%` },
        { labelKey: 'exp.m.suite', value: r.perSuite, tone: r.key === 'stable' ? 'ok' : r.key === 'noisy' ? 'warn' : 'bad' },
        { labelKey: 'exp.m.calls', value: r.calls },
      ],
    };
  },
};

export type Bug = 'staleIndex' | 'brokenJson' | 'hallucination' | 'injection';
export type Check = 'exactMatch' | 'schema' | 'recall' | 'judge' | 'injectionSuite';

const CATCHES: Record<Check, Bug[]> = {
  exactMatch: [],
  schema: ['brokenJson'],
  recall: ['staleIndex'],
  judge: ['hallucination'],
  injectionSuite: ['injection'],
};

/** Does this check fail the build for this regression? Exact string matching fails on harmless rewording too. */
export function catches(bug: Bug, check: Check) {
  if (check === 'exactMatch') return { key: 'noisy', caught: false };
  return CATCHES[check].includes(bug) ? { key: 'caught', caught: true } : { key: 'missed', caught: false };
}

export const BREAK_IT: PanelModel = {
  testId: 'llmtest-break',
  controls: [
    {
      kind: 'choice', id: 'bug', labelKey: 'break.bug',
      options: [{ value: 'staleIndex', labelKey: 'break.bug.staleIndex' }, { value: 'brokenJson', labelKey: 'break.bug.brokenJson' }, { value: 'hallucination', labelKey: 'break.bug.hallucination' }, { value: 'injection', labelKey: 'break.bug.injection' }],
      initial: 'staleIndex',
    },
    {
      kind: 'choice', id: 'check', labelKey: 'break.check',
      options: [
        { value: 'exactMatch', labelKey: 'break.check.exactMatch' },
        { value: 'schema', labelKey: 'break.check.schema' },
        { value: 'recall', labelKey: 'break.check.recall' },
        { value: 'judge', labelKey: 'break.check.judge' },
        { value: 'injectionSuite', labelKey: 'break.check.injectionSuite' },
      ],
      initial: 'judge',
    },
  ],
  evaluate(x: Inputs): Outcome {
    const r = catches(x.bug as Bug, x.check as Check);
    return {
      status: r.caught ? 'ok' : r.key === 'noisy' ? 'busy' : 'overloaded',
      statusKey: `break.status.${r.key}`,
      metrics: [{ labelKey: 'break.m.caught', value: r.caught ? '@break.yes' : '@break.no', tone: r.caught ? 'ok' : 'bad' }],
    };
  },
};
