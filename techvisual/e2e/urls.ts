import { findLesson, lessonPath } from '../src/lessons/registry';

export function lessonUrl(id: string): string {
  const l = findLesson(id);
  if (!l) throw new Error(`unknown lesson ${id}`);
  return lessonPath(l);
}
