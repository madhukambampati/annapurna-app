/**
 * Troubleshooting scenario engine (pure). A scenario is an incident with
 * evidence the learner gathers through a simulated terminal, then a root
 * cause and a fix to choose. Outputs are fixed per scenario: nothing runs.
 */
import { hashString, seededShuffle } from '../quiz/quiz';

export { hashString };
import { parseCommandLine, type CommandOutput } from '../terminal/terminal';
import type { Level } from '../../data/types';
import type { RepairSpec } from './repair';

export interface Evidence {
  /** Command lines that return this output (whitespace-normalised, exact match). */
  cmd: string | string[];
  out: string[];
  /** Evidence that points to the root cause; shown in the debrief. */
  key?: boolean;
}

export interface Choice {
  text: string;
  correct?: boolean;
  /** Why this choice is right or wrong; shown after it is chosen. */
  feedback: string;
}

export interface Scenario {
  id: string;
  title: string;
  summary: string;
  topic: string;
  level: Level;
  minutes: number;
  tags: string[];
  /** The alert, ticket or report the learner starts from. */
  alert: string[];
  /** Prompt of the simulated machine, e.g. "ops@bastion:~$". */
  prompt: string;
  evidence: Evidence[];
  rootCause: Choice[];
  fix: Choice[];
  /** Progressive hints, vaguest first. */
  hints: string[];
  /** What was wrong and why, shown after solving. */
  explanation: string[];
  /** How to stop it happening again. */
  prevention: string[];
  /** Related lesson ids. */
  lessons: string[];
  /**
   * Optional repair stage after the fix choice: the learner applies actions
   * to the simulator and must verify with a fresh check before it is solved.
   */
  repair?: RepairSpec;
}

export const normalise = (line: string) => line.trim().replace(/\s+/g, ' ');

/** Canonical form of a command line: its parsed words joined by single spaces (quotes removed). */
export const canonical = (line: string) => {
  const r = parseCommandLine(line);
  return r.ok ? r.argv.join(' ') : normalise(line);
};

const spellings = (e: Evidence) => (Array.isArray(e.cmd) ? e.cmd : [e.cmd]);
const cmds = (e: Evidence) => spellings(e).map(canonical);

/** Every command that returns output, in scenario order (first spelling of each). */
export const availableCommands = (s: Scenario) => s.evidence.map((e) => normalise(spellings(e)[0]!));

/** Terminal handler for a scenario: known commands print their evidence. */
export function scenarioHandler(s: Scenario, onEvidence?: (index: number) => void) {
  return (argv: string[]): CommandOutput => {
    const line = argv.join(' ');
    if (line === 'help') return { lines: ['Commands that return output in this scenario:', ...availableCommands(s).map((c) => `  ${c}`), '  clear'] };
    const i = s.evidence.findIndex((e) => cmds(e).includes(line));
    if (i === -1) return { lines: [`${argv[0]}: no output for this command in this simulated incident. Type "help" to see the commands you can run.`], error: true };
    onEvidence?.(i);
    return { lines: s.evidence[i]!.out };
  };
}

/** Indexes of the evidence that points to the root cause. */
export const keyEvidence = (s: Scenario): number[] => s.evidence.flatMap((e, i) => (e.key ? [i] : []));

/**
 * The root-cause choices unlock only after the learner has seen every piece of
 * key evidence, so the answer comes from investigating, not from guessing.
 */
export const canDiagnose = (s: Scenario, seen: readonly number[]): boolean => keyEvidence(s).every((i) => seen.includes(i));

export type Stage = 'rootCause' | 'fix' | 'repair' | 'solved';

export interface Attempt {
  stage: Stage;
  wrong: number;
  hintsShown: number;
  /** Indexes of choices already tried (per stage), for feedback. */
  tried: { rootCause: number[]; fix: number[] };
}

export const newAttempt = (): Attempt => ({ stage: 'rootCause', wrong: 0, hintsShown: 0, tried: { rootCause: [], fix: [] } });

/** Submit a choice for the current stage. */
export function choose(s: Scenario, a: Attempt, index: number): Attempt {
  if (a.stage === 'solved' || a.stage === 'repair') return a;
  const stage = a.stage;
  const choice = s[stage][index];
  if (!choice) return a;
  const tried = { ...a.tried, [stage]: a.tried[stage].includes(index) ? a.tried[stage] : [...a.tried[stage], index] };
  if (choice.correct) return { ...a, tried, stage: stage === 'rootCause' ? 'fix' : s.repair ? 'repair' : 'solved' };
  return { ...a, tried, wrong: a.wrong + 1 };
}

/** Finish the repair stage; the caller passes whether a fresh check verified the repair. */
export const finishRepair = (a: Attempt, verified: boolean): Attempt => (a.stage === 'repair' && verified ? { ...a, stage: 'solved' } : a);

export const showHint = (s: Scenario, a: Attempt): Attempt => ({ ...a, hintsShown: Math.min(s.hints.length, a.hintsShown + 1) });

/** Problems with a scenario definition (used by tests). */
export function scenarioProblems(s: Scenario, knownLessons: ReadonlySet<string>, knownTopics: ReadonlySet<string>): string[] {
  const p: string[] = [];
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.id)) p.push('bad id');
  if (!knownTopics.has(s.topic)) p.push(`unknown topic ${s.topic}`);
  if (s.alert.length < 1 || s.summary.length < 30) p.push('alert/summary too short');
  if (s.evidence.length < 3) p.push('needs at least 3 evidence commands');
  if (!s.evidence.some((e) => e.key)) p.push('needs key evidence');
  for (const c of s.evidence.flatMap(spellings)) if (!parseCommandLine(c).ok) p.push(`command cannot be typed in the terminal: ${c}`);
  const all = s.evidence.flatMap(cmds);
  if (new Set(all).size !== all.length) p.push('duplicate command');
  if (all.includes('help') || all.includes('clear')) p.push('reserved command');
  for (const stage of ['rootCause', 'fix'] as const) {
    const cs = s[stage];
    if (cs.length < 3) p.push(`${stage} needs at least 3 choices`);
    if (cs.filter((c) => c.correct).length !== 1) p.push(`${stage} needs exactly one correct choice`);
    if (cs.some((c) => c.feedback.length < 20)) p.push(`${stage} feedback too short`);
  }
  if (s.hints.length < 3) p.push('needs 3 hints');
  if (s.explanation.length < 1 || s.prevention.length < 2) p.push('needs explanation and 2 prevention points');
  for (const l of s.lessons) if (!knownLessons.has(l)) p.push(`unknown lesson ${l}`);
  if (/\b(TODO|TBD|lorem ipsum|placeholder|FIXME|coming soon)\b/i.test(JSON.stringify(s))) p.push('placeholder text');
  return p;
}

/**
 * Display order of a stage's choices: shuffled, but the same on every visit,
 * so the correct answer is not always in the same position.
 */
export const choiceOrder = (s: Scenario, stage: 'rootCause' | 'fix'): number[] =>
  seededShuffle(s[stage].map((_, i) => i), hashString(`${s.id}:${stage}`));
