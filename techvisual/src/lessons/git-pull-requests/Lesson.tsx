import type { LessonContent } from '../../content/schema';
import { ModelLesson } from '../../lesson-kit/ModelLesson';
import { makeText } from '../../lesson-kit/text';
import { SoloPullRequest } from './SoloPullRequest';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

export default function GitPullRequestsLesson({ content }: { content: LessonContent }) {
  return (
    <ModelLesson lessonId="git-pull-requests" content={content} diagram={diagram} beginner={beginner}
      experiment={EXPERIMENT} breakIt={BREAK_IT} practice={<SoloPullRequest text={makeText(content.strings)} />} />
  );
}
