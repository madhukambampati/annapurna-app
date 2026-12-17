import { describe, expect, it } from 'vitest';
import { storage, STORAGE_KEYS } from '../../lib/storage';
import { emptyTerminal } from '../../platform/terminal/terminal';
import { evaluationSession } from './session';
import { LABS } from '../../data/labs';
import { script } from '../shared/labSim';
import { CASES, EVAL_SIM, initialEval, KB, metrics } from './evaluation';

const lab = LABS.find((l) => l.id === 'ai-evaluation')!;
const run = (lines: string[]) => script(EVAL_SIM, lines);

const REFERENCE: [number, string, string][] = [
  [1, 'faithful', 'ok'],
  [2, 'unfaithful', 'retrieval'],
  [3, 'unfaithful', 'generation'],
  [4, 'faithful', 'ok'],
  [5, 'unfaithful', 'missing'],
  [6, 'faithful', 'retrieval'],
  [7, 'faithful', 'ok'],
  [8, 'unfaithful', 'generation'],
];
const grades = REFERENCE.flatMap(([n, f, d]) => [`grade ${n} ${f}`, `diagnose ${n} ${d}`]);

describe('evaluation data', () => {
  it('is internally consistent', () => {
    for (const c of CASES) {
      for (const k of [3, 5] as const) {
        const r = c.runs[k];
        expect(r.retrieved.length).toBe(k);
        r.retrieved.forEach((id) => expect(KB[id], id).toBeDefined());
        const hasNeeded = c.needed !== null && r.retrieved.includes(c.needed);
        if (r.diagnosis === 'retrieval') expect(hasNeeded, `case ${c.id}`).toBe(false);
        if (r.diagnosis === 'generation') expect(hasNeeded, `case ${c.id}`).toBe(true);
        if (r.diagnosis === 'missing') expect(c.needed).toBeNull();
        if (r.correct) expect(r.diagnosis).toBe('ok');
      }
      if (c.needed) expect(KB[c.needed]).toBeDefined();
    }
  });

  it('a larger top-k fixes retrieval failures only', () => {
    expect(metrics(3).retrievalHitRate).toEqual({ hits: 5, total: 7 });
    expect(metrics(5).retrievalHitRate).toEqual({ hits: 7, total: 7 });
    expect(metrics(3).correct.n).toBe(3);
    expect(metrics(5).correct.n).toBe(5);
  });
});

describe('evaluation console', () => {
  it('kb search finds chunks and reports gaps', () => {
    expect(run(['kb search bicycles']).out[0]).toContain('[baggage-2]');
    expect(run(['kb search insurance']).out[0]).toContain('No chunk');
  });

  it('the report explains disagreements', () => {
    const out = run(['grade 6 unfaithful', 'eval report']).out.join('\n');
    expect(out).toContain('Case 6: reference is faithful / retrieval');
  });

  it('rejects bad input', () => {
    expect(EVAL_SIM.run(initialEval(), ['grade', '9', 'faithful']).error).toBe(true);
    expect(EVAL_SIM.run(initialEval(), ['diagnose', '1', 'model']).error).toBe(true);
    expect(EVAL_SIM.run(initialEval(), ['eval', 'run', '--top-k', '4']).error).toBe(true);
  });
});

describe('ai evaluation lab tasks', () => {
  it('none pass at the start', () => {
    for (const t of lab.tasks) expect(EVAL_SIM.checks[t.id]!(initialEval(), []), t.id).toBe(false);
  });

  it('the reference grades complete every task', () => {
    const { world } = run(['eval list', 'eval show 1', 'eval show 2', 'eval show 3', ...grades, 'eval report', 'eval run --top-k 5']);
    for (const t of lab.tasks) expect(EVAL_SIM.checks[t.id]!(world, []), t.id).toBe(true);
  });

  it('one wrong grade blocks the report task', () => {
    const { world } = run([...grades, 'grade 6 unfaithful', 'eval report']);
    expect(EVAL_SIM.checks.report!(world, [])).toBe(false);
  });
});

it('keeps grades for both retrieval settings separate after reopening', () => {
  const { world } = run(['eval show 2', 'grade 2 unfaithful', 'diagnose 2 retrieval', 'eval run --top-k 5', 'grade 2 faithful', 'diagnose 2 ok']);
  expect(world.diagnosis).toEqual({ '3:2': 'retrieval', '5:2': 'ok' });
  const term = emptyTerminal(['Case 2']);
  expect(evaluationSession.save(world, term)).toBe(true);
  expect(evaluationSession.restore()).toEqual({ world, term });
  expect(evaluationSession.clear()).toBe(true);
  expect(evaluationSession.restore()).toBeUndefined();
});

it('rejects unsupported evaluation cases, duplicate inspections and malformed grades', () => {
  for (const patch of [{ topK: 4 }, { shown: [9] }, { shown: [1, 1, 1] },
    { faithful: { '3:7': 'true' } }, { diagnosis: { '5:3': {} } }, { diagnosis: { '3:11': 'ok' } }]) {
    storage.set(STORAGE_KEYS.evaluation, JSON.stringify({ version: 1, world: { ...initialEval(), ...patch }, term: emptyTerminal() }));
    expect(evaluationSession.restore()).toBe('invalid');
  }
  evaluationSession.clear();
});
