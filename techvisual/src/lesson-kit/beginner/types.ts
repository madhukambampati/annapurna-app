export const STAGES = ['See', 'Predict', 'Interact', 'Understand', 'Practise', 'Break', 'Fix', 'Validate'] as const;
export type Stage = (typeof STAGES)[number];

export interface Check {
  question: string;
  options: readonly string[];
  correct: number;
  reason: string;
  hints?: readonly string[];
}

export interface Guide {
  heading: string;
  see: string;
  predict: Check;
  interact: string;
  understand: string;
  practise: string;
  break: string;
  fix: string;
  validate: Check;
  terms: readonly [term: string, meaning: string][];
}

export interface CodeGuide extends Guide {
  starter: string;
  broken: string;
  task: 'tickets' | 'deliveries';
  target: string;
}

export type Signal = 'normal' | 'active' | 'good' | 'warning' | 'bad';
export type Glyph = 'laptop' | 'router' | 'rack' | 'file' | 'package' | 'pod' | 'gate' | 'table' | 'memory' | 'gpu' | 'tokens';

export interface Part {
  id: string;
  kind: Glyph;
  label: string;
  detail: string;
  signal?: Signal;
  tokens?: readonly string[];
  fill?: number;
}

export interface SceneFrame {
  parts: readonly Part[];
  caption: string;
  result: string;
  /** True only when this run demonstrates the requested recovery. */
  recovered: boolean;
  packet?: { at: number; label: string };
}

export interface WorkshopState {
  input: number;
  position: number;
  fault: boolean;
  fixed: boolean;
}

export interface Activity extends Guide {
  layout: 'route' | 'package' | 'cluster' | 'tables' | 'pipeline' | 'document' | 'compute';
  choices: readonly string[];
  run: string;
  faultLabel: string;
  fixLabel: string;
  /** A repair that needs a distinct action to test the new rule. */
  retryLabel?: string;
  positions: number;
  frame: (state: WorkshopState) => SceneFrame;
}
