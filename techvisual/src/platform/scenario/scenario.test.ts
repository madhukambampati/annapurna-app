import { describe, expect, it } from 'vitest';
import { SCENARIOS, findScenario } from '../../data/scenarios';
import { TOPICS } from '../../data/topics';
import { LESSONS } from '../../lessons/registry';
import { parseCommandLine } from '../terminal/terminal';
import { availableCommands, canDiagnose, choose, finishRepair, keyEvidence, newAttempt, scenarioHandler, scenarioProblems, showHint } from './scenario';

const lessons = new Set(LESSONS.map((l) => l.id));
const topics = new Set(TOPICS.map((t) => t.id));

describe('scenario data', () => {
  it('has 32 scenarios with unique ids', () => {
    expect(SCENARIOS.length).toBe(32);
    expect(new Set(SCENARIOS.map((s) => s.id)).size).toBe(SCENARIOS.length);
  });
  it.each(SCENARIOS.map((s) => [s.id, s] as const))('%s is well formed', (_id, s) => {
    expect(scenarioProblems(s, lessons, topics)).toEqual([]);
  });
  it('every listed command returns its evidence through the handler', () => {
    for (const s of SCENARIOS) {
      const h = scenarioHandler(s);
      availableCommands(s).forEach((c, i) => {
        const parsed = parseCommandLine(c);
        if (!parsed.ok) return; // reported by scenarioProblems
        const r = h(parsed.argv);
        expect(r.error, `${s.id}: ${c}`).toBeFalsy();
        expect(r.lines).toEqual(s.evidence[i]!.out);
      });
    }
  });
});

describe('scenario engine', () => {
  const s = findScenario('crashloopbackoff')!;
  it('reports evidence and errors for unknown commands', () => {
    const seen: number[] = [];
    const h = scenarioHandler(s, (i) => seen.push(i));
    expect(h(['help']).lines.join('\n')).toContain(availableCommands(s)[0]);
    expect(h(['rm', '-rf', '/']).error).toBe(true);
    h(availableCommands(s)[1]!.split(' '));
    expect(seen).toEqual([1]);
  });
  it('moves from root cause to fix to solved and counts wrong answers', () => {
    const rcWrong = s.rootCause.findIndex((c) => !c.correct);
    const rcRight = s.rootCause.findIndex((c) => c.correct);
    const fixRight = s.fix.findIndex((c) => c.correct);
    let a = choose(s, newAttempt(), rcWrong);
    expect(a).toMatchObject({ stage: 'rootCause', wrong: 1 });
    a = choose(s, a, rcRight);
    expect(a.stage).toBe('fix');
    a = choose(s, a, fixRight);
    // Kubernetes scenarios add a repair stage that a verified check finishes.
    expect(a.stage).toBe(s.repair ? 'repair' : 'solved');
    if (s.repair) a = finishRepair(a, true);
    expect(a.stage).toBe('solved');
    expect(choose(s, a, 0)).toBe(a);
  });
  it('caps hints at the number available', () => {
    let a = newAttempt();
    for (let i = 0; i < 10; i++) a = showHint(s, a);
    expect(a.hintsShown).toBe(s.hints.length);
  });
});

describe('evidence gate (QA audit TV-002)', () => {
  it('root-cause choices unlock only after every key clue has been seen', () => {
    for (const s of SCENARIOS) {
      const keys = keyEvidence(s);
      expect(keys.length).toBeGreaterThan(0);
      expect(canDiagnose(s, [])).toBe(false);
      const nonKey = s.evidence.map((_, i) => i).filter((i) => !keys.includes(i));
      expect(canDiagnose(s, nonKey)).toBe(false);
      for (const missing of keys) expect(canDiagnose(s, keys.filter((i) => i !== missing)), s.id).toBe(false);
      expect(canDiagnose(s, keys)).toBe(true);
    }
  });
});
