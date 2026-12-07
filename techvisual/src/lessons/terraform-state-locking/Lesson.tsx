import type { LessonContent } from '../../content/schema';
import { ModelLesson } from '../../lesson-kit/ModelLesson';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

export default function TerraformStateLockingLesson({ content }: { content: LessonContent }) {
  return <ModelLesson lessonId="terraform-state-locking" content={content} diagram={diagram} beginner={beginner} experiment={EXPERIMENT} breakIt={BREAK_IT} />;
}
