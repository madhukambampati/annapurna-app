import { findLesson, lessonPath, type LessonEntry } from '../lessons/registry';
import { finishedStudy, isLabComplete, type Progress } from '../platform/progress/model';
import { LAB_INDEX } from './labIndex';
import { orderedTopicLessons, withPrerequisites } from './sequence';
import { findTopic } from './topics';
import type { ItemKey } from './types';

export interface StudyTarget {
  title: string;
  url: string;
  summary?: string;
  /** Keep a subject sequence active when its next lesson has a different canonical topic. */
  studyTopic?: string;
  endOfSequence?: boolean;
}

/** A page's Next link is relative to that lesson. Resuming a course can still fill earlier gaps. */
export function afterLesson(
  lesson: LessonEntry, progress: Progress,
  topic = lesson.topic, sequence?: readonly LessonEntry[],
): StudyTarget {
  const lessons = sequence ?? orderedTopicLessons(topic);
  const index = lessons.findIndex(entry => entry.id === lesson.id);
  let next = lessons.slice(index + 1).find(entry => !finishedStudy(progress, entry.id));
  if (next && !sequence) {
    // Direct links have no expanded course sequence. Include new foundations for
    // the next unfinished lesson, without looping back to earlier topic lessons.
    const previous = new Set(lessons.slice(0, lessons.indexOf(next)).map<ItemKey>(entry => `lesson:${entry.id}`));
    const chain = withPrerequisites([`lesson:${next.id}`], previous);
    next = chain.map(key => findLesson(key.slice(7))!).find(entry => !finishedStudy(progress, entry.id));
  }
  if (next) return {
    title: next.title, url: lessonPath(next), summary: next.summary,
    ...(next.topic !== topic ? { studyTopic: topic } : {}),
  };

  // A shared lesson can also be a prerequisite for other subjects' labs.
  const inCourse = findTopic(topic)?.domain === 'computer-science';
  const lab = LAB_INDEX.find(l => !isLabComplete(progress, l.id) &&
    (inCourse ? l.topic === topic : l.prerequisites.includes(lesson.id)));
  if (lab) return { title: lab.title, url: lab.url, endOfSequence: true };
  return { title: `Explore ${findTopic(topic)!.name} practice`, url: `/learn/${topic}#practice`, endOfSequence: true };
}
