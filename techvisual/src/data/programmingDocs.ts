import type { SearchDoc } from '../platform/search/search';
import { LANGUAGE_COURSES, PROGRAMMING } from '../programming/catalogue';

// These courses have their own checkpoints and do not change the lesson, topic or path totals.
const common = { kind: 'programming', topic: 'programming', level: 'beginner' } as const;
const aliases = { python: 'py', javascript: 'js', typescript: 'ts', java: 'java', rust: 'rust' };

export const PROGRAMMING_DOCS: readonly SearchDoc<'programming'>[] = [
  {
    ...common, key: 'programming:index', url: '/programming',
    title: PROGRAMMING.title, summary: PROGRAMMING.description,
    tags: ['coding', 'languages', 'courses', 'beginner'],
  },
  ...LANGUAGE_COURSES.map(({ id, name, summary }): SearchDoc<'programming'> => ({
    ...common, key: `programming:${id}`, url: '/programming/' + id,
    title: name + ' programming', summary,
    tags: [aliases[id], 'coding', 'language', 'course', 'foundations', 'beginner'],
  })),
];
