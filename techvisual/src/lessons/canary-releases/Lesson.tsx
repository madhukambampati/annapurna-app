import type { LessonContent } from '../../content/schema';
import { ModelLesson } from '../../lesson-kit/ModelLesson';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { GuidedRollout } from './GuidedRollout';
import { BREAK_IT, EXPERIMENT } from './sim';

export default function CanaryReleasesLesson({ content }: { content: LessonContent }) {
  return <ModelLesson lessonId="canary-releases" content={content} diagram={diagram} beginner={beginner} experiment={EXPERIMENT} breakIt={BREAK_IT} practice={<GuidedRollout />} />;
}
