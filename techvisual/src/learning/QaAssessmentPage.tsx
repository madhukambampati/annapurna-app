import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/useI18n';
import { LEARNING_PAGES } from './catalogue';
import { loadLearning, saveLearning } from './learningProgress';
import { gradeQa, QA_QUESTIONS, type QuestionId } from './qaAssessment';
import { useLearningHead } from './useLearningHead';

export default function QaAssessmentPage() {
  const { t } = useI18n();
  useLearningHead('qaAssessment');
  const [answers, setAnswers] = useState<Partial<Record<QuestionId, number>>>({});
  const [result, setResult] = useState<ReturnType<typeof gradeQa> | null>(null);
  const [saved, setSaved] = useState<boolean | null>(null);
  return <article className="lesson">
    <Link className="back-link" to={LEARNING_PAGES.qa.path}>← {t('qa.title')}</Link>
    <h1>{t('assessment.title')}</h1>
    <p>{t('assessment.description')}</p>
    <h2>{t('assessment.ticket')}</h2>
    <p>{t('assessment.context')}</p>
    <ul>
      <li>{t('assessment.contract')}</li>
      <li>{t('assessment.runA')}</li>
      <li>{t('assessment.runB')}</li>
    </ul>
    <form onSubmit={(event) => {
      event.preventDefault();
      const grade = gradeQa(answers);
      if (!grade.submitted) return;
      setResult(grade);
      if (grade.correct.length === QA_QUESTIONS.length) setSaved(saveLearning({ ...loadLearning(), assessment: true }));
    }}>
      {QA_QUESTIONS.map(({ id }) => <fieldset className="platform-options" key={id}>
        <legend>{t(`assessment.${id}.prompt`)}</legend>
        {([0, 1, 2] as const).map((index) => <label key={index}>
          <input required type="radio" name={id} checked={answers[id] === index} onChange={() => {
            setAnswers({ ...answers, [id]: index });
            setResult(null);
            setSaved(null);
          }} />
          {t(`assessment.${id}.option${index}`)}
        </label>)}
        {result && <p>
          {t(result.correct.some((correct) => correct === id) ? 'assessment.correct' : 'assessment.revisit')} {t(`assessment.${id}.reason`)}
        </p>}
      </fieldset>)}
      <button className="platform-button" type="submit">{t('assessment.submit')}</button>
    </form>
    {result && <p role="status">{t('assessment.score', { score: result.correct.length, total: QA_QUESTIONS.length })}</p>}
    {saved !== null && <p>{t(saved ? 'assessment.saved' : 'dashboard.saveFailed')}</p>}
    <h2>{t('assessment.portfolio')}</h2>
    <p>{t('assessment.rubric')}</p>
    <h2>{t('assessment.ci')}</h2>
    <p>{t('assessment.ciDescription')}</p>
    <ul>
      <li><a href="/starters/checkout-ci.yml" download>{t('assessment.download')}</a></li>
      <li><a href="https://playwright.dev/docs/ci-intro">{t('assessment.ciDocs')}</a></li>
    </ul>
  </article>;
}
