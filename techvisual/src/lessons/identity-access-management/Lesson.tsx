import type { LessonContent } from '../../content/schema';
import { ModelLesson } from '../../lesson-kit/ModelLesson';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

export default function IdentityAccessManagementLesson({ content }: { content: LessonContent }) {
  return <ModelLesson lessonId="identity-access-management" content={content} diagram={diagram} experiment={EXPERIMENT} breakIt={BREAK_IT} />;
}
