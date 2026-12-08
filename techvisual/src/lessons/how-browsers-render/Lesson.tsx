import type { LessonContent } from '../../content/schema';
import { ModelLesson } from '../../lesson-kit/ModelLesson';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

export default function HowBrowsersRenderLesson({ content }: { content: LessonContent }) {
  return <ModelLesson lessonId="how-browsers-render" content={content} diagram={diagram} beginner={beginner} experiment={EXPERIMENT} breakIt={BREAK_IT} />;
}
