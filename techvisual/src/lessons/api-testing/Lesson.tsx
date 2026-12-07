import type { LessonContent } from '../../content/schema';
import { StandardLesson } from '../../lesson-kit/StandardLesson';
import { beginner } from './beginner';
import { BreakIt } from './BreakIt';
import { diagram } from './diagram';
import { Experiment } from './Experiment';

export default function ApiTestingLesson({ content }: { content: LessonContent }) {
  return <StandardLesson lessonId="api-testing" content={content} diagram={diagram} beginner={beginner} Experiment={Experiment} BreakIt={BreakIt} />;
}
