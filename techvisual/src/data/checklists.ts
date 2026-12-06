/**
 * Number of checklist items per project, workplace ticket or interview set,
 * keyed "project-<id>", "workplace-<id>" or "interview-<pathId>".
 */
import { INTERVIEW_SETS } from './interviews';
import { PROJECTS } from './projects';
import { TICKETS } from './workplace';

export function checklistLength(listId: string): number {
  const [kind, ...rest] = listId.split('-');
  const id = rest.join('-');
  if (kind === 'project') return PROJECTS.find((p) => p.id === id)?.steps.length ?? 0;
  if (kind === 'workplace') return TICKETS.find((t) => t.id === id)?.acceptance.length ?? 0;
  if (kind === 'interview') return INTERVIEW_SETS.find((s) => s.pathId === id)?.questions.length ?? 0;
  return 0;
}
