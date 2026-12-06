import { findLesson, lessonPath } from '../lessons/registry';

/**
 * Old URLs were /<lang>/<lesson-id> (DECISIONS.md D-003). Map them to the new
 * language-free paths. public/_redirects does the same at the edge (301).
 */
export function legacyTarget(pathname: string): string | null {
  const m = /^\/(en|te)(?:\/([a-z0-9-]+))?\/?$/.exec(pathname);
  if (!m) return null;
  if (!m[2]) return '/';
  const lesson = findLesson(m[2]);
  return lesson ? lessonPath(lesson) : '/';
}
