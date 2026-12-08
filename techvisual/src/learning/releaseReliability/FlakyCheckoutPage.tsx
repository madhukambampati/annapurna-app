import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/useI18n';
import { SimulationNote } from '../../lesson-kit/SimulationNote';
import { LEARNING_PAGES } from '../catalogue';
import { loadLearning, saveLearning } from '../learningProgress';
import { useLearningHead } from '../useLearningHead';
import { QuoteFixture } from './QuoteFixture';
import { QuoteResults } from './QuoteResults';
import { CHECKPOINT_MS, DIAGNOSES, QUOTE_BUDGET_MS, runIncident, type Diagnosis } from './sim';

export default function FlakyCheckoutPage() {
  const { t } = useI18n();
  useLearningHead('flakyCheckout');
  const [baseline, setBaseline] = useState<ReturnType<typeof runIncident> | null>(null);
  const [diagnosis, setDiagnosis] = useState<Diagnosis | null>(null);
  const [attempt, setAttempt] = useState<Diagnosis | null>(null);
  const [verification, setVerification] = useState<{
    fixed: ReturnType<typeof runIncident>;
    seeded: ReturnType<typeof runIncident>;
    saved: boolean;
  } | null>(null);

  return <article className="lesson">
    <Link className="back-link" to={LEARNING_PAGES.qa.path}>← {t('qa.title')}</Link>
    <h1>{t('flake.title')}</h1>
    <p>{t('flake.description')}</p>
    <p>{t('flake.prep')} <Link to={LEARNING_PAGES.browser.path}>{t('browser.title')}</Link></p>
    <SimulationNote />
    <h2>{t('flake.incident')}</h2>
    <p>{t('flake.problem', { checkpoint: CHECKPOINT_MS, budget: QUOTE_BUDGET_MS })}</p>
    <button className="platform-button" type="button" onClick={() => setBaseline(runIncident('fixed', 'checkpoint'))}>{t('flake.replay')}</button>
    {baseline && <>
      <QuoteResults rows={baseline} title={t('flake.baseline')} />
      <form onSubmit={(event) => {
        event.preventDefault();
        setAttempt(diagnosis);
        setVerification(null);
      }}>
        <fieldset className="platform-options">
          <legend>{t('flake.diagnose')}</legend>
          {DIAGNOSES.map((option) => <label key={option}>
            <input type="radio" name="flake-diagnosis" required checked={diagnosis === option} onChange={() => {
              setDiagnosis(option);
              setAttempt(null);
              setVerification(null);
            }} />
            {t(`flake.cause.${option}`)}
          </label>)}
        </fieldset>
        <button className="platform-button" type="submit">{t('flake.check')}</button>
      </form>
      {attempt && <p role="status">{t(attempt === 'timing' ? 'flake.correct' : 'flake.revisit')}</p>}
      {attempt === 'timing' && <>
        <h2>{t('flake.repair')}</h2>
        <p>{t('flake.repairText', { budget: QUOTE_BUDGET_MS })}</p>
        <button className="platform-button" type="button" onClick={() => {
          const fixed = runIncident('fixed', 'ready');
          const seeded = runIncident('seeded', 'ready');
          const passed = fixed.every((row) => row.outcome === 'pass') && seeded.every((row) => row.outcome === 'incorrect');
          setVerification({ fixed, seeded, saved: passed && saveLearning({ ...loadLearning(), flake: true }) });
        }}>{t('flake.verify')}</button>
        {verification && <>
          <QuoteResults rows={verification.fixed} title={t('flake.fixedResults')} />
          <QuoteResults rows={verification.seeded} title={t('flake.seededResults')} />
          <p role="status">{t(verification.saved ? 'flake.complete' : 'dashboard.saveFailed')}</p>
        </>}
      </>}
    </>}
    <QuoteFixture />
    <h2>{t('flake.followup')}</h2>
    <p>{t('flake.interview')}</p>
    <ul>
      <li><a href="/starters/checkout-readiness.spec.js" download>{t('flake.starter')}</a></li>
      <li><a href="https://playwright.dev/docs/test-assertions">{t('browser.assertions')}</a></li>
      <li><a href="https://playwright.dev/docs/test-retries">{t('flake.retries')}</a></li>
      <li><Link to={LEARNING_PAGES.qaPortfolio.path}>{t('portfolio.title')}</Link></li>
    </ul>
  </article>;
}
