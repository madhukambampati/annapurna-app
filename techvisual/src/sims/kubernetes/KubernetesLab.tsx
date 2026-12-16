import { CommandWorkspace, type CommandLabProps } from '../commands/CommandWorkspace';
import CommandScene from './CommandScene';
import { plan } from './commandPlan';
import { LabLaunch } from '../shared/LabLaunch';
import { useEffect, useReducer, useState } from 'react';
import { Terminal } from '../../components/Terminal';
import type { Lab } from '../../data/labs';
import { completeLabTask } from '../../platform/progress/model';
import { useProgress, useProgressUpdate } from '../../platform/progress/store';
import { LabResetControls } from '../shared/LabResetControls';
import { emptyTerminal, runLine, type TerminalState } from '../../platform/terminal/terminal';
import { advance, EVICTION_TICKS, failNode, findDeployment, podsOf, recoverNode, SIMPLIFICATIONS, TICK_SECONDS, usedCpu, type Cluster, type Pod } from './cluster';
import { kubectl, type ListedResource } from './kubectl';
import { startCluster, TASK_CHECKS } from './lab';

interface State {
  cluster: Cluster;
  term: TerminalState;
  listed: ReadonlySet<ListedResource>;
}

type Action = { type: 'run'; line: string } | { type: 'tick' } | { type: 'fail' | 'recover'; node: string } | { type: 'reset' };

const BANNER = ['Simulated cluster "techvisual-lab" (3 worker nodes). Type "help" for the supported commands.'];

const initial = (): State => ({ cluster: startCluster(), term: emptyTerminal(BANNER), listed: new Set() });

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'run': {
      let cluster = s.cluster;
      let listed = s.listed;
      const term = runLine(s.term, a.line, (argv) => {
        const r = kubectl(cluster, argv);
        cluster = r.cluster;
        if (r.listed) listed = new Set(listed).add(r.listed);
        return r;
      });
      return { cluster, term, listed };
    }
    case 'tick':
      return { ...s, cluster: advance(s.cluster, 1) };
    case 'fail':
      return { ...s, cluster: failNode(s.cluster, a.node) };
    case 'recover':
      return { ...s, cluster: recoverNode(s.cluster, a.node) };
    case 'reset':
      return initial();
  }
}

const AUTO_MS = 2500;

export default function KubernetesLab({ lab, mode }: CommandLabProps) {
  return <CommandWorkspace id="kubernetes-cluster" plan={plan} Scene={CommandScene} mode={mode}>
    <ClusterLab lab={lab} />
  </CommandWorkspace>;
}

function ClusterLab({ lab }: { lab: Lab }) {
  const [state, dispatch] = useReducer(reducer, undefined, initial);
  const [auto, setAuto] = useState(true);
  const progress = useProgress();
  const update = useProgressUpdate();
  const done = progress.labs[lab.id]?.tasks ?? [];

  // Simulated clock.
  useEffect(() => {
    if (!auto) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') dispatch({ type: 'tick' });
    }, AUTO_MS);
    return () => window.clearInterval(id);
  }, [auto]);

  // Check tasks whenever the simulation changes.
  useEffect(() => {
    const taskIds = lab.tasks.map((t) => t.id);
    for (const t of lab.tasks) {
      // completeLabTask ignores tasks that are already done.
      if (TASK_CHECKS[t.id]?.(state.cluster, state.listed)) update((p) => completeLabTask(p, lab.id, t.id, taskIds, new Date()));
    }
  }, [state.cluster, state.listed, lab, update]);

  const c = state.cluster;
  const web = findDeployment(c, 'web')!;
  const webPods = podsOf(c, 'web').filter((p) => p.phase !== 'Terminating');
  const running = webPods.filter((p) => p.phase === 'Running').length;
  const updated = webPods.filter((p) => p.phase === 'Running' && p.image === web.image).length;
  const pending = c.pods.filter((p) => p.node === null);

  return (
    <div className="lab" data-testid="k8s-lab">
      <div className="lab__grid">
        <section className="panel lab__cluster" aria-labelledby="cluster-heading">
          <div className="lab__bar">
            <h2 id="cluster-heading">Cluster</h2>
            <span className="meta-chip" data-testid="sim-clock">
              Simulated time: {c.tick * TICK_SECONDS}s
            </span>
          </div>
          <p className="deploy-line" data-testid="deploy-status">
            <strong>Deployment web</strong>: {running} of {web.replicas} pods ready · {updated} running the current image <code>{web.image}</code>
          </p>
          <ul className="k8s-nodes">
            {c.nodes.map((n) => {
              const pods = c.pods.filter((p) => p.node === n.name);
              const pct = Math.round((usedCpu(c, n.name) / n.cpu) * 100);
              return (
                <li key={n.name} className={`k8s-node${n.ready ? '' : ' k8s-node--down'}${n.schedulable ? '' : ' k8s-node--cordoned'}`} data-node={n.name} data-ready={n.ready}>
                  <div className="k8s-node__head">
                    <strong>{n.name}</strong>
                    <span className={`badge ${n.ready ? 'badge--ok' : 'badge--bad'}`}>{n.ready ? 'Ready' : `NotReady ${n.notReadyTicks * TICK_SECONDS}s`}</span>
                    {!n.schedulable && <span className="badge badge--warn">Cordoned</span>}
                  </div>
                  <p className="k8s-node__cpu">
                    CPU requested {usedCpu(c, n.name)}m of {n.cpu}m ({pct}%)
                  </p>
                  <ul className="k8s-pods" aria-label={`Pods on ${n.name}`}>
                    {pods.length === 0 && <li className="muted">No pods</li>}
                    {pods.map((p) => <PodChip key={p.name} pod={p} />)}
                  </ul>
                  <button
                    type="button"
                    className={`btn btn--small${n.ready ? ' btn--danger' : ''}`}
                    onClick={() => dispatch({ type: n.ready ? 'fail' : 'recover', node: n.name })}
                    data-testid={`${n.ready ? 'fail' : 'recover'}-${n.name}`}
                  >
                    {n.ready ? `Fail ${n.name}` : `Recover ${n.name}`}
                  </button>
                </li>
              );
            })}
          </ul>
          {pending.length > 0 && (
            <div className="k8s-pending">
              <strong>Not scheduled yet</strong>
              <ul className="k8s-pods">{pending.map((p) => <PodChip key={p.name} pod={p} />)}</ul>
            </div>
          )}
          <div className="lab__controls">
            <button type="button" className="btn btn--small" aria-pressed={auto} onClick={() => setAuto(!auto)} data-testid="sim-auto">
              {auto ? 'Pause time' : 'Resume time'}
            </button>
            <button type="button" className="btn btn--small" onClick={() => dispatch({ type: 'tick' })} data-testid="sim-step">
              Advance {TICK_SECONDS} s
            </button>
            <LabResetControls labId={lab.id} label="Reset cluster" onReset={() => dispatch({ type: 'reset' })} hasProgress={(progress.labs[lab.id]?.tasks.length ?? 0) > 0} />
          </div>
          <p className="muted small">
            Eviction from a failed node starts after {EVICTION_TICKS * TICK_SECONDS} simulated seconds. Time moves on its own every {AUTO_MS / 1000} s unless paused; <code>sleep</code> in the terminal also moves it.
          </p>
        </section>

        <section className="lab__terminal" aria-labelledby="terminal-heading">
          <h2 id="terminal-heading">Terminal</h2>
          <LabLaunch labId={lab.id} onRun={(line) => dispatch({ type: 'run', line })} />
          <Terminal
            state={state.term}
            onRun={(line) => dispatch({ type: 'run', line })}
            label="Simulated kubectl terminal"
            suggestions={['kubectl get pods -o wide', 'kubectl get nodes', 'kubectl get events', 'sleep 30']}
          />
        </section>
      </div>

      <section className="panel" aria-labelledby="tasks-heading">
        <h2 id="tasks-heading">
          Tasks <span className="muted">({done.length} of {lab.tasks.length} done)</span>
        </h2>
        <ol className="lab-tasks" data-testid="lab-tasks">
          {lab.tasks.map((t) => {
            const ok = done.includes(t.id);
            return (
              <li key={t.id} className={ok ? 'lab-task lab-task--done' : 'lab-task'} data-task={t.id} data-done={ok}>
                <p className="lab-task__title">
                  <span className={`badge ${ok ? 'badge--ok' : 'badge--muted'}`}>{ok ? 'Done' : 'To do'}</span> <strong>{t.title}</strong>
                </p>
                <p>{t.detail}</p>
                <Hints hints={t.hints} />
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="simplified-heading">
        <h2 id="simplified-heading">What this simulation simplifies</h2>
        <ul>{SIMPLIFICATIONS.map((s) => <li key={s}>{s}</li>)}</ul>
      </section>
    </div>
  );
}

function PodChip({ pod }: { pod: Pod }) {
  const tone = pod.phase === 'Running' ? 'ok' : pod.phase === 'Terminating' || pod.phase === 'Unknown' ? 'muted' : pod.phase === 'Pending' || pod.phase === 'ContainerCreating' ? 'warn' : 'bad';
  return (
    <li className={`pod-chip pod-chip--${tone}`} data-pod={pod.name} data-phase={pod.phase}>
      <span className="pod-chip__name">{pod.name}</span>
      <span className="pod-chip__phase">{pod.phase}</span>
    </li>
  );
}

function Hints({ hints }: { hints: readonly string[] }) {
  const [shown, setShown] = useState(0);
  return (
    <div className="hints">
      {hints.slice(0, shown).map((h, i) => (
        <p key={i} className="hint">
          <strong>Hint {i + 1}:</strong> {h}
        </p>
      ))}
      {shown < hints.length && (
        <button type="button" className="btn btn--small btn--quiet" onClick={() => setShown(shown + 1)}>
          {shown === 0 ? 'Show a hint' : 'Show another hint'}
        </button>
      )}
    </div>
  );
}
