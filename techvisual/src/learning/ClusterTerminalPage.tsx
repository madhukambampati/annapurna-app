import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/useI18n';
import { SimulationNote } from '../lesson-kit/SimulationNote';
import { createCluster, failNode, FAST_EVICTION_SECONDS, restartNode, tick, workingPods } from '../lessons/kubernetes-node-failure/sim';
import { LEARNING_PAGES } from './catalogue';
import { CLUSTER_COMMANDS, readClusterCommand } from './clusterTerminal';
import { useLearningHead } from './useLearningHead';

export default function ClusterTerminalPage() {
  const { lang, t } = useI18n();
  useLearningHead('terminal');
  const [cluster, setCluster] = useState(() => createCluster(FAST_EVICTION_SECONDS));
  const [command, setCommand] = useState<string>(CLUSTER_COMMANDS[0]);
  const [output, setOutput] = useState<string[] | null>(null);

  const controls = [
    { key: 'fail', action: () => failNode(cluster, 'n2') },
    { key: 'advance', action: () => tick(cluster) },
    { key: 'restore', action: () => restartNode(cluster, 'n2') },
    { key: 'reset', action: () => createCluster(FAST_EVICTION_SECONDS) },
  ] as const;

  return <article className="lesson">
    <Link className="back-link" to={LEARNING_PAGES.devops.path}>← {t('track.devops.title')}</Link>
    <h1>{t('terminal.title')}</h1>
    <p>{t('terminal.description')}</p>
    <p><Link to={`/${lang}/kubernetes-node-failure`}>{t('terminal.prerequisite')}</Link></p>
    <SimulationNote />
    <p>{t('terminal.task')}</p>
    <p aria-live="polite">{t('terminal.metrics', { time: cluster.time, count: workingPods(cluster), total: cluster.replicas })}</p>
    <div className="platform-nav">
      {controls.map(({ key, action }) => <button className="platform-button" type="button" key={key} onClick={() => {
        setCluster(action());
        setOutput(null);
      }}>{t(`terminal.${key}`)}</button>)}
    </div>
    <section aria-labelledby="terminal-controls">
      <h2 id="terminal-controls">{t('terminal.controls')}</h2>
      <ul>{CLUSTER_COMMANDS.map((value) => <li key={value}><code>{value}</code></li>)}</ul>
      <form onSubmit={(event) => {
        event.preventDefault();
        setOutput(readClusterCommand(command, cluster) ?? [t('terminal.unknown')]);
      }}>
        <label>{t('terminal.command')} <input value={command} onChange={(event) => setCommand(event.target.value)} maxLength={64} required autoComplete="off" /></label>
        {' '}<button className="platform-button" type="submit">{t('terminal.run')}</button>
      </form>
      {output && <pre className="terminal-output" role="status" aria-label={t('terminal.output')}>{output.join('\n')}</pre>}
    </section>
    <h2>{t('terminal.review')}</h2>
    <p>{t('terminal.explain')}</p>
    <a href="https://kubernetes.io/docs/concepts/architecture/nodes/">{t('terminal.references')}</a>
  </article>;
}
