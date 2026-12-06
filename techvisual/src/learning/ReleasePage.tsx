import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/useI18n';
import { SimulationNote } from '../lesson-kit/SimulationNote';
import { LEARNING_PAGES } from './catalogue';
import { loadLearning, saveLearning } from './learningProgress';
import { checkoutFixture, diagnosisOptions, evaluateRelease, EXPECTED_TOTAL, initialRelease, type Diagnosis } from './qaRelease';
import { useLearningHead } from './useLearningHead';

const repairs = ['fix', 'retry', 'skipCheck'] as const;

export default function ReleasePage() {
  const { lang, t } = useI18n();
  useLearningHead('incident');
  const [state, setState] = useState(initialRelease);
  const [choice, setChoice] = useState<Diagnosis | null>(null);
  const [hint, setHint] = useState(0);
  const [saved, setSaved] = useState<boolean | null>(null);
  const report = evaluateRelease(state);
  const initialReport = evaluateRelease(initialRelease);
  const total = initialReport.tests.find((test) => test.id === 'total');

  function verify() {
    const next = { ...state, verified: true };
    setState(next);
    if (evaluateRelease(next).canRelease) setSaved(saveLearning({ ...loadLearning(), incident: true }));
  }

  return (
    <article className="lesson">
      <Link className="back-link" to={LEARNING_PAGES.qa.path}>← {t('qa.title')}</Link>
      <h1>{t('release.title')}</h1>
      <p className="lesson__summary">{t('release.description')}</p>
      <SimulationNote />
      <p><Link to={`/${lang}/api-testing`}>{t('release.prepare')}</Link></p>
      <section className="lesson-section" aria-labelledby="release-evidence">
        <h2 id="release-evidence">{t('release.evidence')}</h2>
        <p>{t('release.context', { fixture: checkoutFixture, expected: EXPECTED_TOTAL })}</p>
        <p><code>{t('release.architecture')}</code></p>
        <details><summary>{t('release.log')}</summary>
          <p>{t('release.logOutput', { expected: total?.expected ?? '', actual: total?.actual ?? '' })}</p>
        </details>
        <details><summary>{t('release.metrics')}</summary><p>{t('release.metricOutput')}</p></details>
        <details><summary>{t('release.config')}</summary><p>{t('release.configOutput')}</p></details>
        <button type="button" className="platform-button" disabled={hint === 2} onClick={() => setHint(hint + 1)}>{t('release.hint')}</button>
        <div aria-live="polite">
          {hint > 0 && <p>{t('release.hintOne')}</p>}
          {hint > 1 && <p>{t('release.hintTwo')}</p>}
        </div>
      </section>
      <section className="lesson-section" aria-labelledby="release-diagnosis">
        <h2 id="release-diagnosis">{t('release.diagnose')}</h2>
        <fieldset className="platform-options">
          <legend>{t('release.root')}</legend>
          {diagnosisOptions.map((option) => (
            <label key={option}><input type="radio" name="diagnosis" checked={choice === option} onChange={() => setChoice(option)} />{t(`release.${option}`)}</label>
          ))}
        </fieldset>
        <button className="platform-button" type="button" disabled={!choice} onClick={() => {
          setState({ ...initialRelease, diagnosis: choice });
          setSaved(null);
        }}>{t('release.submit')}</button>
        {state.diagnosis && <p role="status">{t(state.diagnosis === 'totalBug' ? 'release.correct' : 'release.incorrect')}</p>}
      </section>
      {state.diagnosis === 'totalBug' && (
        <section className="lesson-section" aria-labelledby="release-validation">
          <h2 id="release-validation">{t('release.validate')}</h2>
          <p>{t('release.validationIntro')}</p>
          <fieldset className="platform-options">
            <legend>{t('release.action')}</legend>
            {repairs.map((repair) => (
              <label key={repair}><input type="radio" name="repair" checked={state.repair === repair} onChange={() => {
                setState({ ...state, repair, verified: false });
                setSaved(null);
              }} />{t(`release.${repair}`)}</label>
            ))}
          </fieldset>
          <button className="platform-button" type="button" disabled={!state.repair} onClick={verify}>{t('release.run')}</button>
          {state.verified && (
            <>
              <ul aria-label={t('release.results')}>
                {report.tests.map((test) => (
                  <li key={test.id}>{t(`release.test.${test.id}`)} — {t(test.passed ? 'release.pass' : 'release.fail')}
                    {!test.passed && ` · ${t('release.expectedActual', { expected: test.expected ?? '', actual: test.actual ?? '' })}`}
                  </li>
                ))}
              </ul>
              <p role="status">{t(report.canRelease ? 'release.allowed' : state.repair === 'skipCheck' ? 'release.missingCheck' : 'release.blocked')}</p>
              {report.canRelease && <p>{t('release.prevent')}</p>}
              {saved === false && <p role="status">{t('dashboard.saveFailed')}</p>}
              {report.canRelease && <p><Link to={LEARNING_PAGES.project.path}>{t('project.title')}</Link></p>}
              {saved && <Link to={LEARNING_PAGES.dashboard.path}>{t('nav.myLearning')}</Link>}
            </>
          )}
        </section>
      )}
    </article>
  );
}
