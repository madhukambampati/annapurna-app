import { lessonPath, type LessonEntry } from '../lessons/registry';
import { finishedStudy, isLabComplete, type Progress } from '../platform/progress/model';
import { LAB_INDEX } from './labIndex';
import { orderedTopicLessons } from './sequence';
import { findTopic } from './topics';

export interface StudyTarget {
  title: string;
  url: string;
  summary?: string;
  endOfSequence?: boolean;
}

/** A page's Next link is relative to that lesson. Resuming a course can still fill earlier gaps. */
export function afterLesson(
  lesson: LessonEntry, progress: Progress,
  topic = lesson.topic, sequence = orderedTopicLessons(topic),
): StudyTarget {
  const index = sequence.findIndex(entry => entry.id === lesson.id);
  const next = sequence.slice(index + 1).find(entry => !finishedStudy(progress, entry.id));
  if (next) return { title: next.title, url: lessonPath(next), summary: next.summary };

  const lab = LAB_INDEX.find(l => l.prerequisites.includes(lesson.id) && !isLabComplete(progress, l.id));
  if (lab) return { title: lab.title, url: lab.url, endOfSequence: true };
  return { title: `Explore ${findTopic(topic)!.name} practice`, url: `/learn/${topic}#practice`, endOfSequence: true };
}
