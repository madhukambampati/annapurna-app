/**
 * Shape of a per-language lesson content file: content/<lesson-id>/<lang>.json.
 * Configuration (diagram layout, simulation logic) lives in code; every word a
 * learner reads lives in these files.
 */

export const CONTENT_STATUSES = ['draft', 'approved', 'machine-drafted, needs owner review'] as const;
export type ContentStatus = (typeof CONTENT_STATUSES)[number];

export interface ContentMeta {
  language: string;
  status: ContentStatus;
  /** ISO date (YYYY-MM-DD) the technical content was last reviewed. */
  lastReviewed: string;
}

export interface InterviewItem {
  question: string;
  answer: string;
}

export interface ConfigExample {
  title: string;
  /** Language hint for the code block: yaml, bash, json, http, python, java, typescript, text… */
  language: string;
  code: string;
  explanation: string;
}

export interface Mistake {
  mistake: string;
  fix: string;
}

export interface TroubleshootingItem {
  symptom: string;
  cause: string;
  check: string;
  fix: string;
}

export interface Simplification {
  simplified: string;
  reality: string;
}

export interface QuizItem {
  id: string;
  prompt: string;
  options: string[];
  correct: number[];
  explanation: string;
  optionFeedback?: Record<number, string>;
}

/** The first explanation, shared by lesson pages and their guided workshops. */
export interface LessonIntroduction {
  question: string;
  meaning: string;
  purpose: string;
  example: string;
  check: string;
  answer: string;
}

export interface LessonContent {
  _meta: ContentMeta;
  title: string;
  introduction: LessonIntroduction;
  /** Short definitions shown before the workshop, local to this lesson. */
  vocabulary: Record<string, string>;
  /** <meta name="description">, roughly 120–160 characters. */
  metaDescription: string;
  /** Learning objectives: what the learner can do afterwards. */
  objectives: string[];
  /** The real-world problem this technology solves. */
  problem: { paragraphs: string[] };
  analogy: { paragraphs: string[] };
  explanation: { paragraphs: string[]; points?: string[] };
  experiment: { intro: string };
  breakIt: { intro: string };
  /** Real configuration, code or commands, explained. */
  config: { intro: string; examples: ConfigExample[] };
  mistakes: Mistake[];
  troubleshooting: TroubleshootingItem[];
  /** How the technology shows up in a real job. */
  workplace: { paragraphs: string[] };
  interview: InterviewItem[];
  quiz: QuizItem[];
  assignment: { task: string; steps: string[]; doneWhen: string[] };
  summary: string[];
  /** Where this lesson simplifies, and what real systems do instead. */
  simplifications: Simplification[];
  references: { title: string; url: string }[];
  /** Labels referenced by key from diagram/experiment configuration. */
  strings: Record<string, string>;
}

/** Content for a diagram-only page (e.g. the engine preview). */
export interface DiagramContent {
  _meta: ContentMeta;
  title: string;
  strings: Record<string, string>;
}

export const INTERVIEW_QUESTION_COUNT = 5;
export const MIN_QUIZ_QUESTIONS = 5;
