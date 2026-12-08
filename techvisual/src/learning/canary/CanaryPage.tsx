import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/useI18n';
import { SimulationNote } from '../../lesson-kit/SimulationNote';
import { LEARNING_PAGES } from '../catalogue';
import { loadLearning, saveLearning } from '../learningProgress';
import { useLearningHead } from '../useLearningHead';
import {
  advanceRollout, canAdvance, initialRollout, MAX_ERRORS_PERCENT, openWindow, rollbackRollout, WINDOW_REQUESTS,
  type Candidate,
} from './sim';

export default function CanaryPage() {
  const { t } = useI18n();
  useLearningHead('canary');
  const [state, setState] = useState(() => initialRollout('regressed'));
  const [verified, setVerified] = useState({ hold: false, promote: false });
  const [notice, setNotice] = useState<'rollback' | 'complete' | 'storage' | null>(null);
  const observation = state.observation;
  const formatRate = (rate: number) => rate.toFixed(2);

  function record(next: typeof verified) {
    setVerified(next);
    if (next.hold && next.promote) {
      setNotice(saveLearning({ ...loadLearning(), rollout: true }) ? 'complete' : 'storage');
    }
  }

  return <article className="lesson">
    <Link className="back-link" to={LEARNING_PAGES.devops.path}>← {t('track.devops.title')}</Link>
    <h1>{t('canary.title')}</h1>
    <p>{t('canary.description')}</p>
    <p>{t('canary.prep')} <Link to={LEARNING_PAGES.qaPortfolio.path}>{t('portfolio.title')}</Link></p>
    <SimulationNote />
    <h2>{t('canary.brief')}</h2>
    <p>{t('canary.policy', { requests: WINDOW_REQUESTS, threshold: MAX_ERRORS_PERCENT })}</p>
    <p>{t('canary.task')}</p>
    <section className="panel quote-fixture" aria-labelledby="canary-console">
      <h2 id="canary-console">{t('canary.console')}</h2>
      <label>{t('canary.candidate')} <select value={state.candidate} disabled={state.weight > 0} onChange={(event) => {
        const next: Candidate = event.target.value === 'healthy' ? 'healthy' : 'regressed';
        setState(initialRollout(next));
        setNotice(null);
      }}>
        <option value="regressed">{t('canary.regressed')}</option>
        <option value="healthy">{t('canary.healthy')}</option>
      </select></label>
      <div className="canary-meter">
        <p>{t('canary.traffic', { stable: 100 - state.weight, canary: state.weight })}</p>
        <meter aria-label={t('canary.trafficMeter')} min={0} max={100} value={state.weight} />
      </div>
      <div className="canary-actions">
        <button type="button" className="platform-button" disabled={!canAdvance(state)} onClick={() => {
          setState(advanceRollout(state));
          setNotice(null);
        }}>{t(state.weight === 0 ? 'canary.start' : 'canary.advance')}</button>
        <button type="button" className="platform-button" disabled={state.weight === 0 || !!observation} onClick={() => {
          const next = openWindow(state);
          setState(next);
          if (next.weight === 100 && next.observation?.passes) record({ ...verified, promote: true });
        }}>{t('canary.observe')}</button>
        <button type="button" className="platform-button" disabled={state.weight === 0} onClick={() => {
          setState(rollbackRollout(state));
          setNotice('rollback');
          if (observation && !observation.passes) record({ ...verified, hold: true });
        }}>{t('canary.rollback')}</button>
      </div>
      <div aria-live="polite">
        {state.weight > 0 && !observation && <p>{t('canary.awaiting')}</p>}
        {observation && <p>{t(observation.passes ? 'canary.pass' : 'canary.hold', {
          candidate: formatRate(observation.canaryRate ?? 0), overall: formatRate(observation.aggregateRate),
        })}</p>}
        {notice && <p>{t(`canary.notice.${notice}`)}</p>}
      </div>
      <ul>
        <li>{t(verified.hold ? 'canary.holdDone' : 'canary.holdTodo')}</li>
        <li>{t(verified.promote ? 'canary.promoteDone' : 'canary.promoteTodo')}</li>
      </ul>
    </section>
    {state.history.length > 0 && <details>
      <summary>{t('canary.history')}</summary>
      <ul>
        {state.history.map((window, index) => <li key={index}>{t('canary.window', {
          weight: window.weight, errors: window.canaryErrors, requests: window.canaryRequests,
          stableErrors: window.stableErrors, stableRequests: window.stableRequests,
        })}</li>)}
      </ul>
    </details>}
    <h2>{t('canary.review')}</h2>
    <p>{t('canary.explain')}</p>
    <p>{t('canary.portfolio')}</p>
    <p><Link to={LEARNING_PAGES['blue-green-vs-canary'].path}>{t('comparison.rollout.title')}</Link></p>
    <ul>
      <li><a href="https://argo-rollouts.readthedocs.io/en/stable/features/canary/">{t('canary.reference')}</a></li>
      <li><a href="https://argo-rollouts.readthedocs.io/en/stable/features/analysis/">{t('canary.analysisReference')}</a></li>
    </ul>
  </article>;
}
