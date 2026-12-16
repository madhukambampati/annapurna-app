import { arrayOf, bool, choice, count, integer, maybe, nullable, shape, str, useSimState, where } from '../../lesson-kit/simDraft';
import { useEffect, useId, useState } from 'react';
import { ActionButton, RadioGroup } from '../../lesson-kit/controls';
import { EventLog, Pill, type Tone } from '../../lesson-kit/EventLog';
import type { PanelProps } from '../../lesson-kit/StandardLesson';
import {
  crashContainer, createCluster, DEFAULT_EVICTION_SECONDS, deletePod, failNode, FAST_EVICTION_SECONDS, freeSlots, GRACE_SECONDS,
  MAX_CLUSTER_EVENTS, MAX_REPLICAS, MIN_REPLICAS, readyPods, restartNode, setEvictionSeconds, setReplicas, tick, TICK_SECONDS, workingPods, type ClusterEvent,
} from './sim';

const TONES: Record<ClusterEvent['type'], Tone> = {
  nodeFailed: 'bad', nodeNotReady: 'warn', podsEvicted: 'warn', podPending: 'bad', podCreated: 'info', podScheduled: 'ok', nodeRestarted: 'ok', nodeReady: 'ok',
  podDeleted: 'bad', containerRestarted: 'warn', scaled: 'info',
};
const RUN_MS = 500;

const webId = str(16, /^web-[1-9]\d{0,9}$/);
const nodeId = choice('n1', 'n2', 'n3');
const validCluster = where(shape<ReturnType<typeof createCluster>>({
  time: count, evictionSeconds: choice(DEFAULT_EVICTION_SECONDS, FAST_EVICTION_SECONDS),
  nodes: arrayOf(shape({
    id: nodeId, up: bool, ready: bool, lastHeartbeat: count, notReadySince: maybe(count),
  }), 3, 3),
  pods: arrayOf(shape({
    id: webId, node: nullable(nodeId), phase: choice('running', 'unknown', 'pending'), restarts: maybe(count),
  }), MAX_REPLICAS),
  replicas: integer(MIN_REPLICAS, MAX_REPLICAS), nextPod: integer(1),
  events: arrayOf(shape({
    time: count, type: choice('nodeFailed', 'nodeNotReady', 'podsEvicted', 'podPending', 'podCreated', 'podScheduled',
      'nodeRestarted', 'nodeReady', 'podDeleted', 'containerRestarted', 'scaled'),
    node: maybe(nodeId), pod: maybe(webId), count: maybe(count),
  }), MAX_CLUSTER_EVENTS),
}), (s) => new Set(s.nodes.map((n) => n.id)).size === 3 && new Set(s.pods.map((p) => p.id)).size === s.pods.length
  && s.pods.every((p) => Number(p.id.slice(4)) < s.nextPod && (p.node === null) === (p.phase === 'pending')));

export function BreakIt({ text, onInteract }: PanelProps) {
  const [s, setS] = useSimState('s', () => createCluster(), validCluster);
  const [running, setRunning] = useState(false);
  const [podChoice, setPodChoice] = useSimState('podChoice', 'web-1', webId);
  const selectId = useId();

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setS(tick), RUN_MS);
    return () => window.clearInterval(id);
  }, [running, setS]);

  const nodeName = (id?: string) => (id ? text(`node.${id}`) : '');
  const working = workingPods(s);
  const ready = readyPods(s);
  const podIds = s.pods.map((p) => p.id);
  const selected = podIds.includes(podChoice) ? podChoice : podIds[0] ?? '';
  const act = (f: (x: typeof s) => typeof s) => {
    setS(f);
    onInteract();
  };

  return (
    <div className="break-it">
      <div className="break-it__toolbar">
        <RadioGroup<string>
          legend={text('break.evictionWait')}
          name="k8s-eviction"
          value={String(s.evictionSeconds)}
          options={[
            { value: String(DEFAULT_EVICTION_SECONDS), label: text('break.eviction.default') },
            { value: String(FAST_EVICTION_SECONDS), label: text('break.eviction.fast') },
          ]}
          onChange={(v) => setS((x) => setEvictionSeconds(x, Number(v)))}
        />
        <div className="break-it__buttons">
          <ActionButton label={text('break.next')} onClick={() => setS(tick)} testId="break-next" />
          <ActionButton label={running ? text('break.pause') : text('break.run')} onClick={() => setRunning((r) => !r)} testId="break-run" />
          <ActionButton
            label={text('break.reset')}
            onClick={() => {
              setRunning(false);
              setS(createCluster());
              setPodChoice('web-1');
            }}
            testId="break-reset"
          />
        </div>
      </div>

      <div className="break-it__toolbar">
        <div className="break-it__buttons" role="group" aria-label={text('break.replicasLabel')}>
          <ActionButton label={text('break.replicasDown')} onClick={() => act((x) => setReplicas(x, x.replicas - 1))} disabled={s.replicas <= MIN_REPLICAS} testId="replicas-down" />
          <span className="break-it__count" data-testid="break-desired" data-count={s.replicas}>{text('break.desired', { count: s.replicas })}</span>
          <ActionButton label={text('break.replicasUp')} onClick={() => act((x) => setReplicas(x, x.replicas + 1))} disabled={s.replicas >= MAX_REPLICAS} testId="replicas-up" />
        </div>
        <div className="break-it__buttons">
          <label htmlFor={selectId}>{text('break.podPick')}</label>
          <select id={selectId} value={selected} onChange={(e) => setPodChoice(e.target.value)} data-testid="pod-select" disabled={podIds.length === 0}>
            {podIds.map((id) => <option key={id} value={id}>{id}</option>)}
          </select>
          <ActionButton tone="danger" label={text('break.crashContainer')} onClick={() => act((x) => crashContainer(x, selected))} disabled={!selected} testId="crash-container" />
          <ActionButton tone="danger" label={text('break.deletePod')} onClick={() => act((x) => deletePod(x, selected))} disabled={!selected} testId="delete-pod" />
        </div>
      </div>

      <ul className="cluster-nodes">
        {s.nodes.map((n) => {
          const pods = s.pods.filter((p) => p.node === n.id);
          return (
            <li key={n.id} className="container-card" data-testid={`k8s-${n.id}`} data-up={n.up} data-ready={n.ready} data-pods={pods.length}>
              <div className="container-card__head">
                <strong>{nodeName(n.id)}</strong>
                <span className="pill-row">
                  <Pill tone={n.up ? 'ok' : 'bad'}>{n.up ? text('break.machineUp') : text('break.machineDown')}</Pill>
                  <Pill tone={n.ready ? 'ok' : 'warn'}>{n.ready ? text('break.ready') : text('break.notReady')}</Pill>
                </span>
              </div>
              <p className="container-card__info">
                {pods.length === 0
                  ? text('break.noPods')
                  : pods
                      .map((p) => `${p.id}${p.phase === 'unknown' ? ` (${text('break.unknown')})` : ''}${p.restarts ? ` (${text('break.restarts', { count: p.restarts })})` : ''}`)
                      .join(', ')}
              </p>
              {n.up ? (
                <ActionButton
                  tone="danger"
                  label={text('break.fail', { node: nodeName(n.id) })}
                  onClick={() => {
                    setS((x) => failNode(x, n.id));
                    onInteract();
                  }}
                  testId={`fail-${n.id}`}
                />
              ) : (
                <ActionButton tone="success" label={text('break.restart', { node: nodeName(n.id) })} onClick={() => setS((x) => restartNode(x, n.id))} testId={`restart-${n.id}`} />
              )}
            </li>
          );
        })}
      </ul>

      <div className="break-it__stats">
        <p data-testid="break-time">{text('break.time', { seconds: s.time })}</p>
        <p data-testid="break-working" data-count={working} className={working < s.replicas ? 'is-bad' : undefined}>
          {text('break.working', { count: working, total: s.replicas })}
        </p>
        <p data-testid="break-ready" data-count={ready}>
          {text('break.readyCount', { count: ready, total: s.replicas })}
        </p>
        <p data-testid="break-free" data-count={freeSlots(s)}>{text('break.freeSlots', { count: freeSlots(s) })}</p>
      </div>
      {s.pods.some((p) => p.phase === 'pending') && (
        <p className="status-line status-line--overloaded" data-testid="break-pending">{text('break.pendingWarning')}</p>
      )}

      <p className="break-it__note" data-testid="break-timing">
        {text('break.timing', { tick: TICK_SECONDS, grace: GRACE_SECONDS, eviction: DEFAULT_EVICTION_SECONDS })}
      </p>

      <EventLog
        heading={text('break.logHeading')}
        empty={text('break.logEmpty')}
        testId="break-log"
        items={s.events.map((e, i) => ({
          key: `${e.time}-${i}-${e.type}-${s.events.length}`,
          type: e.type,
          tone: TONES[e.type],
          text: text(`break.event.${e.type}`, { time: e.time, node: nodeName(e.node), pod: e.pod ?? '', count: e.count ?? 0 }),
        }))}
      />
    </div>
  );
}
