/**
 * Number of checklist items per project or workplace assignment, keyed
 * "project-<id>" / "workplace-<id>". Filled from the project and workplace data.
 */
import { PROJECTS } from './projects';
import { ASSIGNMENTS } from './workplace';

export function checklistLength(listId: string): number {
  const [kind, ...rest] = listId.split('-');
  const id = rest.join('-');
  if (kind === 'project') return PROJECTS.find((p) => p.id === id)?.checklist.length ?? 0;
  if (kind === 'workplace') return ASSIGNMENTS.find((a) => a.id === id)?.tasks.length ?? 0;
  return 0;
}
