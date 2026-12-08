import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useI18n } from '../../i18n/useI18n';
import { SimulationNote } from '../../lesson-kit/SimulationNote';
import NotFoundPage from '../../pages/NotFoundPage';
import { LEARNING_PAGES } from '../catalogue';
import { loadLearning, saveLearning } from '../learningProgress';
import { useLearningHead } from '../useLearningHead';
import {
  INCIDENT_ACTIONS, INCIDENT_CAUSES, INCIDENT_IDS, isIncidentId, ROLLOUT_INCIDENTS,
  type IncidentAction, type IncidentCause, type IncidentId,
} from './catalogue';
import {
  applyIntervention, COMMANDS, CPU_REQUEST, createRollout, isRepaired, readEvidence, rolloutStatus,
  verifyRollout, type CommandId,
} from './sim';

const SOURCES = {
  crashloopbackoff: 'https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/#container-restarts',
  'failed-readiness-probe': 'https://kubernetes.io/docs/concepts/workloads/pods/probes/',
  'pending-kubernetes-pod': 'https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/#how-pods-with-resource-requests-are-scheduled',
  imagepullbackoff: 'https://kubernetes.io/docs/concepts/containers/images/#imagepullbackoff',
  'kubernetes-service-unreachable': 'https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/#does-the-service-have-any-endpointslices',
};

export default function RolloutIncidentPage() {
  const { scenario } = useParams();
  return isIncidentId(scenario) ? <Incident key={scenario} scenario={scenario} /> : <NotFoundPage />;
}

function Incident({ scenario }: { scenario: IncidentId }) {
  const { t } = useI18n();
  const fixture = ROLLOUT_INCIDENTS[scenario];
  const page = LEARNING_PAGES[fixture.page];
  useLearningHead(fixture.page);
  const [rollout, setRollout] = useState(() => createRollout(scenario));
  const [command, setCommand] = useState<CommandId | null>(null);
  const [inspected, setInspected] = useState<CommandId[]>([]);
  const [hint, setHint] = useState(false);
  const [cause, setCause] = useState<IncidentCause | null>(null);
  const [diagnosis, setDiagnosis] = useState<'correct' | 'wrong' | 'evidence' | null>(null);
  const [action, setAction] = useState<IncidentAction | null>(null);
  const [feedback, setFeedback] = useState<'restored' | 'mitigated' | 'rollbackBlocked' | 'unresolved' | 'storage' | null>(null);
  const observed = rolloutStatus(rollout);

  function verify() {
    const verified = verifyRollout(rollout);
    setRollout(verified);
    if (isRepaired(verified)) {
      const learning = loadLearning();
      const incidents = Array.from(new Set([...(learning.rolloutIncidents ?? []), scenario]));
      setFeedback(saveLearning({ ...learning, rolloutIncidents: incidents }) ? 'restored' : 'storage');
    } else {
      setFeedback(observed.condition === 'rolledBack'
        ? (observed.endpoints > 0 ? 'mitigated' : 'rollbackBlocked')
        : 'unresolved');
    }
  }

  return <article className="lesson">
    <Link className="back-link" to={LEARNING_PAGES.troubleshooting.path}>← {t('nav.troubleshooting')}</Link>
    <h1>{t(page.title)}</h1>
    <p>{t(page.description)}</p>
    <p>{t('rolloutLab.context')}</p>
    <SimulationNote />
    <section aria-labelledby="rollout-evidence">
      <h2 id="rollout-evidence">{t('rolloutLab.evidence')}</h2>
      <p>{t('rolloutLab.commands')}</p>
      <div className="incident-commands" role="group" aria-label={t('rolloutLab.evidence')}>
        {COMMANDS.map(({ id, command: label }) => <button
          className="platform-button" type="button" key={id} aria-pressed={command === id}
          onClick={() => {
            setCommand(id);
            setInspected((commands) => commands.includes(id) ? commands : [...commands, id]);
          }}
        ><code>{label}</code></button>)}
      </div>
      {command !== null && <pre className="terminal-output" role="status" aria-label={t('terminal.output')}>
        {rollout.verified ? readEvidence(rollout, command).join('\n') : t('rolloutLab.awaiting')}
      </pre>}
      <details>
        <summary>{t('rolloutLab.config')}</summary>
        <dl>
          <dt>CHECKOUT_MODE</dt><dd>{rollout.configuration.checkoutMode ? <code>standard</code> : t('rolloutLab.unset')}</dd>
          <dt>{t('rolloutLab.probePath')}</dt><dd><code>{rollout.configuration.probePath}</code></dd>
          <dt>{t('rolloutLab.image')}</dt><dd><code>{rollout.configuration.image}</code></dd>
          <dt>{t('rolloutLab.selector')}</dt><dd><code>app={rollout.configuration.serviceSelector}</code></dd>
          <dt>{t('rolloutLab.request')}</dt><dd>{CPU_REQUEST} mCPU</dd>
          <dt>{t('rolloutLab.headroom')}</dt><dd>{rollout.configuration.availableCpu} mCPU</dd>
        </dl>
      </details>
      <button className="platform-button" type="button" disabled={hint} onClick={() => setHint(true)}>{t('rolloutLab.hint')}</button>
      {hint && <p role="status">{t(`rolloutLab.${fixture.cause}.hint`)}</p>}
    </section>
    <section aria-labelledby="rollout-diagnosis">
      <h2 id="rollout-diagnosis">{t('rolloutLab.diagnose')}</h2>
      <form onSubmit={(event) => {
        event.preventDefault();
        if (!cause) return;
        setDiagnosis(cause !== fixture.cause ? 'wrong' : inspected.includes(fixture.evidence) ? 'correct' : 'evidence');
      }}>
        <fieldset className="platform-options">
          <legend>{t('rolloutLab.cause')}</legend>
          {INCIDENT_CAUSES.map((option) => <label key={option}>
            <input type="radio" name="rollout-cause" checked={cause === option} onChange={() => {
              setCause(option);
              setDiagnosis(null);
              setFeedback(null);
            }} />
            {t(`rolloutLab.cause.${option}`)}
          </label>)}
        </fieldset>
        <button className="platform-button" type="submit" disabled={inspected.length === 0 || cause === null}>{t('rolloutLab.check')}</button>
      </form>
      {diagnosis && <p role="status">{t(`rolloutLab.diagnosis.${diagnosis}`)}</p>}
    </section>
    {diagnosis === 'correct' && <section aria-labelledby="rollout-restore">
      <h2 id="rollout-restore">{t('rolloutLab.restore')}</h2>
      <p>{t(`rolloutLab.${fixture.cause}.explain`)}</p>
      <form onSubmit={(event) => {
        event.preventDefault();
        if (!action) return;
        setRollout(applyIntervention(rollout, action));
        setFeedback(null);
      }}>
        <fieldset className="platform-options">
          <legend>{t('rolloutLab.intervention')}</legend>
          {INCIDENT_ACTIONS.map((option) => <label key={option}>
            <input type="radio" name="rollout-intervention" checked={action === option} onChange={() => setAction(option)} />
            {t(`rolloutLab.action.${option}`)}
          </label>)}
        </fieldset>
        <button className="platform-button" type="submit" disabled={action === null}>{t('rolloutLab.apply')}</button>
      </form>
      <p aria-live="polite">{t(rollout.verified ? 'rolloutLab.endpoints' : 'rolloutLab.awaiting', { count: observed.endpoints })}</p>
      <button className="platform-button" type="button" disabled={rollout.verified} onClick={verify}>{t('rolloutLab.verify')}</button>
      {feedback && <p role="status">{t(`rolloutLab.feedback.${feedback}`)}</p>}
      {(feedback === 'restored' || feedback === 'storage') && <p>{t(`rolloutLab.${fixture.cause}.prevent`)}</p>}
    </section>}
    <h2>{t('rolloutLab.more')}</h2>
    <ul>
      {INCIDENT_IDS.filter((id) => id !== scenario).map((id) => {
        const related = LEARNING_PAGES[ROLLOUT_INCIDENTS[id].page];
        return <li key={id}><Link to={related.path}>{t(related.title)}</Link></li>;
      })}
      <li><a href={SOURCES[scenario]}>{t('rolloutLab.reference')}</a></li>
    </ul>
  </article>;
}
