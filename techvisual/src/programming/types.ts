export type LanguageId = 'python' | 'javascript' | 'typescript' | 'java' | 'rust';

/** A bounded simulation of the displayed example. Line numbers are one-based.
 * Each frame is the state after that line, with cumulative console output. */
export interface TraceFrame {
  line: number;
  vars: Record<string, string | number | boolean>;
  note: string;
  output?: string;
  error?: string;
}

export interface Trace {
  lines: string[];
  frames: TraceFrame[];
}

interface Repair {
  line: string;
  feedback: string;
}

export interface Exercise {
  title: string;
  concept: string;
  analogy: string;
  syntaxHelp: string;
  input: { label: string; valueText: (value: number) => string; min: number; max: number; initial: number };
  // The prediction is always asked about the initial working run.
  prediction: {
    question: string;
    choices: [string, string, string];
    correct: number;
    why: string;
    feedback: [string, string, string];
  };
  // Ask for a specific input and a result the learner should observe.
  practice: { value: number; task: string; why: string };
  // Show the broken run and let the learner choose a replacement line.
  bug: { task: string; hint: string; fixes: [Repair, Repair, Repair]; correct: 0 | 1 | 2 };
  // When broken=false, use the correct repair. Its line must appear verbatim (trimmed) in lines.
  run: (value: number, broken: boolean) => Trace;
  takeaway: string;
}

export interface LanguageCourse {
  id: LanguageId;
  version: string;
  // Optional instructions to run the standalone working examples on your own device.
  local: string;
  references: { title: string; url: string }[];
  steps: [Exercise, Exercise, Exercise, Exercise, Exercise];
}
