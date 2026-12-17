import type { LanguageId } from './types';

export const PROGRAMMING = {
  title: 'Programming courses',
  description: 'Learn Python, JavaScript, TypeScript, Java or Rust with guided examples, code practice, debugging and portfolio projects.',
  intro: 'Programming means writing instructions a computer can follow. Pick one language for the work you want to do. Trace your first program, practise one concept at a time, then build a project and take a skills check.',
};

interface CourseInfo {
  id: LanguageId;
  name: string;
  summary: string;
}

export const LANGUAGE_COURSES: readonly CourseInfo[] = [
  { id: 'python', name: 'Python', summary: 'Start here if you are unsure. Learn to count, make decisions and work with records for data analysis, AI and automation.' },
  { id: 'javascript', name: 'JavaScript', summary: 'Start here for the web. Learn how a page can calculate a value, respond to a choice and work with a list of items.' },
  { id: 'typescript', name: 'TypeScript', summary: 'Build on JavaScript. Describe the values your code expects and catch mistakes before the program runs.' },
  { id: 'java', name: 'Java', summary: 'Start here for backend services or test automation. Group related information and actions into reusable objects.' },
  { id: 'rust', name: 'Rust', summary: 'Explore systems programming. Follow which part of a program owns a value and when another part can borrow it.' },
];

export const STAGES = ['Predict', 'Trace', 'Practise', 'Fix'] as const;
export const MODULE_COUNT = 5;
export const listFor = (id: LanguageId) => 'programming-' + id;
export const checkpoint = (step: number, stage: number) => 'module-' + (step + 1) + '-' + STAGES[stage]!.toLowerCase();
export const CHECKPOINTS = Array.from({ length: MODULE_COUNT }, (_, step) =>
  STAGES.map((_, stage) => checkpoint(step, stage))).flat();

export function courseStatus(completed: readonly string[] = []) {
  const missing = CHECKPOINTS.findIndex(key => !completed.includes(key));
  const finished = missing < 0;
  const next = finished ? 0 : missing;
  const done = Array.from({ length: MODULE_COUNT }, (_, i) =>
    STAGES.every((_, stage) => completed.includes(checkpoint(i, stage))));
  return { finished, done, count: done.filter(Boolean).length, step: Math.floor(next / STAGES.length), stage: next % STAGES.length };
}
