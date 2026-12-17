import type { LabSim } from '../shared/labSim';

/** A result is graded only after successful execution by the real lab simulator. */
export interface Observation<W> {
  before: W;
  after: W;
  argv: readonly string[];
  lines: readonly string[];
}

export interface Goal<W> {
  /** A short, concrete goal in plain language, no answer or command syntax. */
  goal: string;
  /** Worked example used by Watch and Guided practice, never displayed in Challenge. */
  example: string;
  /** Guided explanation before running the example. */
  why: string;
  /** Explain the effect after a successful step. Must also suit alternative valid commands. */
  effect: string;
  /** Return true for goal achieved, otherwise actionable feedback on the actual result. */
  check: (result: Observation<W>) => true | string;
}

export interface Exercise<W> {
  title: string;
  brief: string;
  steps: readonly Goal<W>[];
  takeaway: string;
}

export interface CommandPlan<W> {
  sim: Pick<LabSim<W>, 'initial' | 'run' | 'prompt' | 'raw'>;
  /** Syntax shared by Guided and Challenge. Never include targets, arguments or step-specific answers. */
  completions: readonly string[];
  /** Plain language, define the core idea before examples. */
  concept: string;
  guided: Exercise<W>;
  challenge: Exercise<W>;
}
