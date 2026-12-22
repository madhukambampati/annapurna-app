export const levels = ['Beginner', 'Intermediate', 'Advanced', 'Professional'] as const;
export type Level = typeof levels[number];
// The walkthrough models a specific snippet. No free-form user text is ever run.
// Line numbers are one-based. Steps show a value and the reason for the change.
export type Moment = [line: number, state: string, explanation: string];
export type Run = { steps: Moment[]; result: string };
export type Sample = [name: string, literal: string];
export interface Topic {
  id: string; // short kebab-case slug, unique in the language
  title: string;
  level: Level;
  concepts: string[]; // subtopics
  explain: string; // plain English definition, why, when
  guide: [string, string, ...string[]]; // small worked example with a different input
  task: string; // concrete goal for a small workplace scenario
  code: string; // a valid snippet with @input replaced by supplied literal and @edit by the exact code fragment
  samples: [Sample, Sample, ...Sample[]]; // give neutral names, do not reveal answers
  repair: [broken: string, correct: string, explanation: string]; // fragments, not necessarily whole lines
  alternatives?: string[]; // equivalent repairs for this specific exercise
  hint: string; // how to fix without giving the answer
  run: (sampleIndex: number, broken: boolean) => Run; // different cases, highlight steps, deterministic output
  interview: [question: string, answer: string]; // explain in own words
  source: string; // specific official documentation HTTPS
}
export interface Project {
  title: string;
  brief: string;
  starter: string; // usable multiline code scaffold for the learner to complete locally
  filename: string;
  preparation: string[]; // explain the extra skills the starter needs
  checks: string[]; // specific acceptance tests with input and expected output
  stretch: string;
}
// Additional projects have independent links, tests and optional checklists.
export interface PracticeProject extends Project {
  id: string;
  tests: string;
}
export interface Track {
  topics: Topic[];
  project: Project;
  projects?: PracticeProject[];
}
