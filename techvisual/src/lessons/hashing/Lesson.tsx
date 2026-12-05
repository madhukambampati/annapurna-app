import type { LessonContent } from '../../content/schema';
import { StandardLesson } from '../../lesson-kit/StandardLesson';
import { BreakIt } from './BreakIt';
import { diagram } from './diagram';
import { Experiment } from './Experiment';

export default function HashingLesson({ content }: { content: LessonContent }) {
  return <StandardLesson lessonId="hashing" content={content} diagram={diagram} Experiment={Experiment} BreakIt={BreakIt} />;
}
