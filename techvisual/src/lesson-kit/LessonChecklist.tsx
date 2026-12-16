import { Link } from 'react-router-dom';
import { ProgressBar } from '../components/ui';
import { useI18n } from '../i18n/useI18n';
import { SECTION_IDS, type LessonRecord, type SectionId } from '../platform/progress/model';

const ACTIONS: Record<Exclude<SectionId, 'quiz'>, string> = {
  analogy: 'Scroll to the everyday example and read it.',
  explanation: 'Open the technical explanation and scroll its text into view.',
  diagram: 'Play the whole diagram or use Next step to visit every frame in one view. Skipping to the end misses steps.',
  experiment: 'Change a setting or run the experiment and watch the result.',
  breakIt: 'Change a control in the failure simulation and see what happens.',
  interview: 'Open the interview questions, then select one question to reveal its answer.',
};

export function LessonChecklist({ record, complete, quizGoal }: {
  record: LessonRecord | undefined;
  complete: boolean;
  quizGoal: string;
}) {
  const { t } = useI18n();
  const parts = record?.sections ?? [];
  const total = SECTION_IDS.length;
  const count = t('lesson.progress', { done: parts.length, total });
  return (
    <details id="lesson-checklist" className="lesson-deep-dive study-record">
      <summary>{complete ? 'Lesson complete · Review all sections' : 'Full lesson checklist'}</summary>
      {complete ? (
        <p className="ok-text">{parts.length === total
          ? t('lesson.sectionsComplete')
          : 'You passed the workshop and quiz. Any remaining parts are optional.'}</p>
      ) : record?.workshopPassed ? (
        <p>You finished the workshop. Pass the <Link to="#quiz">lesson quiz</Link> to complete this lesson.</p>
      ) : (
        <>
          <p>To complete this lesson, finish all {total} parts below. You can also finish the guided workshop through Validate and pass the lesson quiz.</p>
          <div data-testid="lesson-progress-bar"><ProgressBar value={parts.length / total} label={count} text={count} /></div>
        </>
      )}
      <ul className="study-record__parts">
        {SECTION_IDS.map(id => {
          const done = parts.includes(id);
          const optional = record?.workshopPassed && id !== 'quiz';
          return (
            <li key={id}>
              <Link to={'#' + id} aria-describedby={'credit-' + id}>{t(`section.${id}`)}</Link>
              <span className={done ? 'badge badge--ok' : 'badge badge--muted'}>{done ? 'Done' : optional ? 'Optional' : 'To do'}</span>
              <span id={'credit-' + id} className="small">{id === 'quiz' ? quizGoal : ACTIONS[id]}</span>
            </li>
          );
        })}
      </ul>
    </details>
  );
}
