import type { LessonContent } from '../../content/schema';
import { ModelLesson } from '../../lesson-kit/ModelLesson';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { reviewModel } from './review';
import { BREAK_IT, EXPERIMENT } from './sim';

export default function WebVulnerabilitiesLesson({ content }: { content: LessonContent }) {
  return <ModelLesson guidedModels={{ experiment: reviewModel, breakIt: reviewModel }} lessonId="web-vulnerabilities" content={content} diagram={diagram} beginner={beginner} experiment={EXPERIMENT} breakIt={BREAK_IT} />;
}
