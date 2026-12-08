import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/useI18n';
import { SimulationNote } from '../../lesson-kit/SimulationNote';
import { LEARNING_PAGES } from '../catalogue';
import { loadLearning, saveLearning } from '../learningProgress';
import { useLearningHead } from '../useLearningHead';
import { QuoteResults } from './QuoteResults';
import { evaluatePlan, PROFILE_IDS, QUOTE_BUDGET_MS, type Assertion, type Profile } from './sim';

export default function PortfolioPage() {
  const { t } = useI18n();
  useLearningHead('qaPortfolio');
  const [profiles, setProfiles] = useState<Profile[]>(['desktop']);
  const [assertion, setAssertion] = useState<Assertion>('checkpoint');
  const [quantityCoverage, setQuantityCoverage] = useState(false);
  const [overloaded, setOverloaded] = useState(false);
  const [report, setReport] = useState<ReturnType<typeof evaluatePlan> | null>(null);
  const [decision, setDecision] = useState<'fixed' | 'seeded' | 'neither' | null>(null);
  const [feedback, setFeedback] = useState<'matched' | 'incorrect' | 'needsEvidence' | 'saveFailed' | null>(null);

  function clearReview() {
    setReport(null);
    setDecision(null);
    setFeedback(null);
  }

  function recordDecision() {
    if (!report || !decision) return;
    if (decision !== (report.canPromoteFixed ? 'fixed' : 'neither')) {
      setFeedback('incorrect');
      return;
    }
    if (!report.canPromoteFixed) {
      setFeedback('needsEvidence');
      return;
    }
    setFeedback(saveLearning({ ...loadLearning(), portfolio: true }) ? 'matched' : 'saveFailed');
  }

  function downloadReport() {
    if (!report || !decision) return;
    const rows = [
      ...report.knownGood.map((row) => ({ ...row, candidate: t('browser.fixed') })),
      ...report.candidate.map((row) => ({ ...row, candidate: t('browser.seeded') })),
    ];
    const markdown = [
      `# ${t('portfolio.report')}`,
      '',
      t('portfolio.reportDisclaimer'),
      '',
      `- ${t('portfolio.decision')}: ${t(`portfolio.choose.${decision}`)}`,
      `- ${t('portfolio.assertions')}: ${t(`portfolio.strategy.${assertion}`)}`,
      `- ${t('portfolio.scope', { budget: QUOTE_BUDGET_MS })}`,
      '',
      `| ${t('browser.candidate')} | ${t('quote.profile')} | ${t('quote.render')} | ${t('quote.expected')} | ${t('quote.observed')} | ${t('quote.result')} |`,
      '| --- | --- | --- | --- | --- | --- |',
      ...rows.map((row) => {
        const fixture = t('quote.row', { profile: t(`quote.${row.profile}`), attempt: row.attempt, quantity: row.quantity });
        const outcome = t(`quote.${row.outcome}`);
        return `| ${row.candidate} | ${fixture} | ${row.readyMs} ms | ${row.expected} | ${row.observed ?? t('quote.unavailable')} | ${outcome} |`;
      }),
      '',
      t('portfolio.rubric'),
      '',
    ].join('\n');
    const url = URL.createObjectURL(new Blob([markdown], { type: 'text/markdown' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'techvisual-checkout-release-evidence.md';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <article className="lesson">
    <Link className="back-link" to={LEARNING_PAGES.qa.path}>← {t('qa.title')}</Link>
    <h1>{t('portfolio.title')}</h1>
    <p>{t('portfolio.description')}</p>
    <p>{t('portfolio.prep')} <Link to={LEARNING_PAGES.flakyCheckout.path}>{t('flake.title')}</Link></p>
    <SimulationNote />
    <h2>{t('portfolio.brief')}</h2>
    <p>{t('portfolio.scope', { budget: QUOTE_BUDGET_MS })}</p>
    <p>{t('portfolio.task')}</p>
    <fieldset className="platform-options">
      <legend>{t('portfolio.profiles')}</legend>
      {PROFILE_IDS.map((profile) => <label key={profile}>
        <input type="checkbox" checked={profiles.includes(profile)} onChange={(event) => {
          setProfiles(event.target.checked ? [...profiles, profile] : profiles.filter((item) => item !== profile));
          clearReview();
        }} />
        {t(`quote.${profile}`)}
      </label>)}
    </fieldset>
    <fieldset className="platform-options">
      <legend>{t('portfolio.assertions')}</legend>
      {(['checkpoint', 'ready'] as const).map((strategy) => <label key={strategy}>
        <input type="radio" name="portfolio-strategy" checked={assertion === strategy} onChange={() => {
          setAssertion(strategy);
          clearReview();
        }} />
        {t(`portfolio.strategy.${strategy}`)}
      </label>)}
    </fieldset>
    <div className="quote-fixture">
      <label><input type="checkbox" checked={quantityCoverage} onChange={(event) => {
        setQuantityCoverage(event.target.checked);
        clearReview();
      }} /> {t('portfolio.quantity')}</label>
      <label><input type="checkbox" checked={overloaded} onChange={(event) => {
        setOverloaded(event.target.checked);
        clearReview();
      }} /> {t('portfolio.overload')}</label>
    </div>
    <button type="button" className="platform-button" disabled={!profiles.length} onClick={() => {
      setReport(evaluatePlan({ assertion, profiles, quantityCoverage, overloaded }));
      setDecision(null);
      setFeedback(null);
    }}>{t('portfolio.run')}</button>
    {report && <>
      <h2>{t('portfolio.review')}</h2>
      <ul>
        <li>{t(report.covered ? 'portfolio.covered' : 'portfolio.gap')}</li>
        <li>{t(report.healthy ? 'portfolio.healthy' : 'portfolio.failing')}</li>
        <li>{t(report.detectsRegression ? 'portfolio.detected' : 'portfolio.missed')}</li>
      </ul>
      <details>
        <summary>{t('portfolio.inspect')}</summary>
        <QuoteResults rows={report.knownGood} title={t('flake.fixedResults')} />
        <QuoteResults rows={report.candidate} title={t('flake.seededResults')} />
      </details>
      <form onSubmit={(event) => { event.preventDefault(); recordDecision(); }}>
        <fieldset className="platform-options">
          <legend>{t('portfolio.decision')}</legend>
          {(['fixed', 'seeded', 'neither'] as const).map((choice) => <label key={choice}>
            <input type="radio" name="release-decision" required checked={decision === choice} onChange={() => {
              setDecision(choice);
              setFeedback(null);
            }} />
            {t(`portfolio.choose.${choice}`)}
          </label>)}
        </fieldset>
        <button type="submit" className="platform-button">{t('portfolio.submit')}</button>
      </form>
      {feedback && <p role="status">{t(`portfolio.feedback.${feedback}`)}</p>}
      {(feedback === 'matched' || feedback === 'saveFailed') && <button type="button" className="platform-button" onClick={downloadReport}>{t('portfolio.download')}</button>}
    </>}
    <h2>{t('assessment.portfolio')}</h2>
    <p>{t('portfolio.rubric')}</p>
  </article>;
}
