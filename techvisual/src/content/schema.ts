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

export interface LessonContent {
  _meta: ContentMeta;
  title: string;
  /** <meta name="description">, roughly 120–160 characters. */
  metaDescription: string;
  analogy: { paragraphs: string[] };
  explanation: { paragraphs: string[]; points?: string[] };
  experiment: { intro: string };
  breakIt: { intro: string };
  interview: InterviewItem[];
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
