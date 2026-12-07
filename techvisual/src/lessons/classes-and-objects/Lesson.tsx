import type { LessonContent } from '../../content/schema';
import { StandardLesson } from '../../lesson-kit/StandardLesson';
import { BreakIt } from './BreakIt';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { Experiment } from './Experiment';

export default function ClassesAndObjectsLesson({ content }: { content: LessonContent }) {
  return <StandardLesson lessonId="classes-and-objects" content={content} diagram={diagram} beginner={beginner} Experiment={Experiment} BreakIt={BreakIt} />;
}
