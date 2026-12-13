import { lessonPath, type LessonEntry } from '../lessons/registry';
import { finishedStudy, isLabComplete, type Progress } from '../platform/progress/model';
import { LAB_INDEX } from './labIndex';
import { orderedTopicLessons } from './sequence';
import { findTopic } from './topics';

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
  topic = lesson.topic, sequence = orderedTopicLessons(topic),
): StudyTarget {
  const index = sequence.findIndex(entry => entry.id === lesson.id);
  const next = sequence.slice(index + 1).find(entry => !finishedStudy(progress, entry.id));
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
