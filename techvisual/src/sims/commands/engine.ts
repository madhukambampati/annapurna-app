import { emptyTerminal, runLine, type TerminalState } from '../../platform/terminal/terminal';
import type { CommandPlan, Exercise } from './plan';

export interface Frame<W> {
  world: W;
  term: TerminalState;
  passed: number;
  feedback?: { kind: 'success' | 'error' | 'retry'; message: string };
}

export function start<W>(plan: CommandPlan<W>): Frame<W> {
  return { world: plan.sim.initial(), term: emptyTerminal(), passed: 0 };
}

/** One command, at most one goal. The output and the scene use the very same transition. */
export function execute<W>(plan: CommandPlan<W>, exercise: Exercise<W>, frame: Frame<W>, line: string): Frame<W> {
  const goal = exercise.steps[frame.passed];
  if (!goal || !line.trim()) return frame;
  const { sim } = plan;
  const before = frame.world;
  let world = before;
  let result: true | string | undefined;
  let error: string | undefined;
  const term = runLine(frame.term, line, argv => {
    const outcome = sim.run(before, argv);
    world = outcome.world;
    if (outcome.error) error = outcome.lines[0];
    else if (argv[0] !== 'help' && argv.at(-1) !== '--help') {
      result = goal.check({ before, after: world, argv, lines: outcome.lines });
    }
    return outcome;
  }, sim.prompt(before), sim.raw);

  const last = term.lines.at(-1);
  if (last?.kind === 'error') {
    // Some failed operations change the simulation (e.g. a failed container start).
    return { ...frame, world, term, feedback: { kind: 'error', message: error ?? last.text } };
  }
  if (result === true) return { world, term, passed: frame.passed + 1, feedback: { kind: 'success', message: goal.effect } };
  return { world, term, passed: frame.passed, feedback: result ? { kind: 'retry', message: result } : undefined };
}

// Keep only a short history of immutable snapshots. No command strings are saved to disk.
export const UNDO_LIMIT = 12;
export const RUN_LIMIT = 100;

export interface Attempt<W> {
  current: Frame<W>;
  undo: Frame<W>[];
  count: number;
}

export function freshAttempt<W>(plan: CommandPlan<W>): Attempt<W> {
  return { current: start(plan), undo: [], count: 0 };
}

export function submit<W>(plan: CommandPlan<W>, exercise: Exercise<W>, attempt: Attempt<W>, line: string): Attempt<W> {
  if (attempt.count >= RUN_LIMIT) return attempt;
  const current = execute(plan, exercise, attempt.current, line);
  if (current === attempt.current) return attempt;
  return {
    current,
    undo: [...attempt.undo.slice(1 - UNDO_LIMIT), attempt.current],
    count: attempt.count + 1,
  };
}

export function undo<W>(attempt: Attempt<W>): Attempt<W> {
  const current = attempt.undo.at(-1);
  return current ? { current, undo: attempt.undo.slice(0, -1), count: attempt.count - 1 } : attempt;
}

/** Watch replays successful examples through a fresh simulator, never a learner's state. */
export function demonstration<W>(plan: CommandPlan<W>): Frame<W>[] {
  const frames = [start(plan)];
  for (const step of plan.guided.steps) {
    const next = execute(plan, plan.guided, frames.at(-1)!, step.example);
    frames.push(next);
    if (next.feedback?.kind !== 'success') break;
  }
  return frames;
}
