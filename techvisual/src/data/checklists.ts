/**
 * Number of checklist items per project, workplace ticket or interview set,
 * keyed "project-<id>", "workplace-<id>" or "interview-<pathId>".
 */
import { findStudyLink } from './studyLinks';

export function checklistLength(listId: string): number {
  return findStudyLink(listId.replace('-', ':'))?.count ?? 0;
}
