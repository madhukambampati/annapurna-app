import { CommandWorkspace, type CommandLabProps } from '../commands/CommandWorkspace';
import CommandScene from './CommandScene';
import { plan } from './commandPlan';
import { LabLaunch } from '../shared/LabLaunch';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Terminal } from '../../components/Terminal';
import type { Lab } from '../../data/labs';
import { completeLabTask } from '../../platform/progress/model';
import { useProgress, useProgressUpdate } from '../../platform/progress/store';
import { LabResetControls } from '../shared/LabResetControls';
import { emptyTerminal, runLine } from '../../platform/terminal/terminal';
import { advance, EVICTION_TICKS, failNode, findDeployment, podsOf, recoverNode, SIMPLIFICATIONS, TICK_SECONDS, usedCpu, type Pod } from './cluster';
import { kubectl } from './kubectl';
import { drainAdvice, startCluster, TASK_CHECKS } from './lab';
import { LabTasks } from '../shared/TerminalLab';
import { clearCluster, hasSavedCluster, loadCluster, saveCluster, type ClusterFrame } from './snapshot';

interface Session {
  frame: ClusterFrame;
  auto: boolean;
  previous: ClusterFrame[];
  generation: number;
  warning?: string;
  saved: boolean;
  undone?: boolean;
}

type Action = { type: 'run'; line: string } | { type: 'tick' } | { type: 'fail' | 'recover'; node: string };

const BANNER = ['Simulated cluster "techvisual-lab" (3 worker nodes). Type "help" for the supported commands.'];

const initial = (): ClusterFrame => ({ cluster: startCluster(), term: emptyTerminal(BANNER), listed: new Set() });

function openSession(): Session {
  const restored = loadCluster();
  const saved = restored && restored !== 'invalid' ? restored : undefined;
  return {
    frame: saved ?? initial(), auto: saved?.auto ?? true, previous: [], generation: 0, saved: !!saved,
    warning: restored === 'invalid' ? 'The saved cluster could not be read. You have a fresh simulation. Your next action will replace the unreadable copy.' : undefined,
  };
}

function reducer(s: ClusterFrame, a: Action): ClusterFrame {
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
  }
}

const AUTO_MS = 2500;

export default function KubernetesLab({ lab, mode }: CommandLabProps) {
  return <CommandWorkspace id="kubernetes-cluster" plan={plan} Scene={CommandScene} mode={mode}>
    <ClusterLab lab={lab} />
  </CommandWorkspace>;
}

function ClusterLab({ lab }: { lab: Lab }) {
  const [session, setSession] = useState(openSession);
  const { frame: state, auto, previous } = session;
  const [prefill, setPrefill] = useState<{ line: string }>();
  const progress = useProgress();
  const update = useProgressUpdate();
  const done = progress.labs[lab.id]?.tasks ?? [];
  const pendingClock = useRef<ClusterFrame | null>(null);

  function persist(next: Session) {
    pendingClock.current = null;
    const saved = saveCluster(next.frame, next.auto);
    setSession({ ...next, saved, warning: saved ? undefined : 'The latest cluster changes could not be saved. Your simulation will still work in this tab.' });
  }

  function dispatch(action: Action, automatic = false) {
    if (action.type === 'run') {
      if (!action.line.trim()) return;
      setPrefill(undefined);
    }
    const frame = reducer(state, action);
    const achieved = lab.tasks.filter(t => !done.includes(t.id) && TASK_CHECKS[t.id]?.(frame.cluster, frame.listed) &&
      (!automatic || !TASK_CHECKS[t.id]?.(state.cluster, state.listed)));
    if (achieved.length) {
      const ids = lab.tasks.map(t => t.id);
      for (const task of achieved) update(p => completeLabTask(p, lab.id, task.id, ids, new Date()));
    }
    if (!automatic) {
      persist({ ...session, frame, undone: false, previous: [...previous, state].slice(-20) });
      return;
    }
    // Save meaningful automatic transitions immediately. A ticking clock alone
    // should neither fill the undo stack nor write to storage every 2.5 s.
    if (session.saved && (frame.cluster.events !== state.cluster.events || achieved.length)) persist({ ...session, frame });
    else {
      if (session.saved) pendingClock.current = frame;
      setSession({ ...session, frame });
    }
  }

  function undo() {
    const frame = previous.at(-1);
    if (!frame) return;
    setPrefill(undefined);
    persist({ ...session, frame, undone: true, previous: previous.slice(0, -1), generation: session.generation + 1 });
  }

  function reset() {
    pendingClock.current = null;
    setPrefill(undefined);
    setSession({
      frame: initial(), auto, previous: [], generation: session.generation + 1, saved: false,
      warning: clearCluster() ? undefined : 'The cluster was reset here, but the browser could not remove its saved copy. It may return on reload.',
    });
  }

  const tick = useEffectEvent(() => {
    // A timer must never recreate a workspace cleared by a reset or restore.
    if (session.saved && !hasSavedCluster()) {
      pendingClock.current = null;
      setPrefill(undefined);
      setSession({ ...openSession(), generation: session.generation + 1 });
      return;
    }
    dispatch({ type: 'tick' }, true);
  });
  useEffect(() => {
    if (!auto) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') tick();
    }, AUTO_MS);
    function flushClock() {
      if (pendingClock.current && hasSavedCluster()) saveCluster(pendingClock.current, true);
      pendingClock.current = null;
    }
    window.addEventListener('pagehide', flushClock);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('pagehide', flushClock);
      flushClock();
    };
  }, [auto]);

  const c = state.cluster;
  const web = findDeployment(c, 'web')!;
  const webPods = podsOf(c, 'web').filter((p) => p.phase !== 'Terminating');
  const running = webPods.filter((p) => p.phase === 'Running').length;
  const updated = webPods.filter((p) => p.phase === 'Running' && p.image === web.image).length;
  const advice = drainAdvice(c);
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
          <p className="small muted">This browser saves the simulation and recent terminal history. Use sample data only. Reset clears this workspace.</p>
          {session.warning && <p className="notice" role="alert">{session.warning}</p>}
          {done.some(id => !TASK_CHECKS[id]?.(c, state.listed)) && (
            <p className="small" data-testid="prior-task-credit">Some Done tasks reflect an earlier attempt or cluster state. Your credit stays saved even when the cluster changes.</p>
          )}
          <div role="status">{advice && <p className="notice" data-testid="drain-advice">{advice}</p>}</div>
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
            <button type="button" className="btn btn--small" aria-pressed={auto} onClick={() => persist({ ...session, auto: !auto })} data-testid="sim-auto">
              {auto ? 'Pause time' : 'Resume time'}
            </button>
            <button type="button" className="btn btn--small" onClick={() => dispatch({ type: 'tick' })} data-testid="sim-step">
              Advance {TICK_SECONDS} s
            </button>
            <LabResetControls labId={lab.id} label="Reset cluster" onReset={reset} hasProgress={(progress.labs[lab.id]?.tasks.length ?? 0) > 0} />
          </div>
          <p className="muted small">
            Undo restores the cluster and terminal before your last command or manual action. You can undo up to 20 actions in this visit.
            Eviction from a failed node starts after {EVICTION_TICKS * TICK_SECONDS} simulated seconds. Time moves on its own every {AUTO_MS / 1000} s unless paused. <code>sleep</code> in the terminal also moves it.
          </p>
        </section>

        <section className="lab__terminal" aria-labelledby="terminal-heading">
          <h2 id="terminal-heading">Terminal</h2>
          <LabLaunch labId={lab.id} onInsert={line => setPrefill({ line })} />
          <Terminal
            key={session.generation}
            prefill={prefill}
            state={state.term}
            onRun={(line) => dispatch({ type: 'run', line })}
            label="Simulated kubectl terminal"
            suggestions={['kubectl get pods -o wide', 'kubectl get nodes', 'kubectl get events', 'sleep 30']}
          />
          <button type="button" className="btn btn--small btn--quiet" onClick={undo} disabled={!previous.length} data-testid="lab-undo">
            Undo last command
          </button>
          <span role="status" className="small muted">{session.undone && ' Action undone. Earned tasks still count.'}</span>
        </section>
      </div>

      <LabTasks lab={lab} done={done} independent />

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
