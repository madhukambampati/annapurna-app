import { useEffect, useState } from 'react';
import { ActionButton, RadioGroup } from '../../lesson-kit/controls';
import { EventLog, Pill, type Tone } from '../../lesson-kit/EventLog';
import type { PanelProps } from '../../lesson-kit/StandardLesson';
import {
  createCluster, DEFAULT_EVICTION_SECONDS, failNode, FAST_EVICTION_SECONDS, readyPods, restartNode, setEvictionSeconds,
  tick, workingPods, type ClusterEvent,
} from './sim';

const TONES: Record<ClusterEvent['type'], Tone> = {
  nodeFailed: 'bad', nodeNotReady: 'warn', podsEvicted: 'warn', podPending: 'bad', podCreated: 'info', podScheduled: 'ok', nodeRestarted: 'ok', nodeReady: 'ok',
};
const RUN_MS = 500;

export function BreakIt({ text, onInteract }: PanelProps) {
  const [s, setS] = useState(() => createCluster());
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setS(tick), RUN_MS);
    return () => window.clearInterval(id);
  }, [running]);

  const nodeName = (id?: string) => (id ? text(`node.${id}`) : '');
  const working = workingPods(s);
  const ready = readyPods(s);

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
            }}
            testId="break-reset"
          />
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
                  : pods.map((p) => `${p.id}${p.phase === 'unknown' ? ` (${text('break.unknown')})` : ''}`).join(', ')}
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
      </div>
      {s.pods.some((p) => p.phase === 'pending') && (
        <p className="status-line status-line--overloaded" data-testid="break-pending">{text('break.pendingWarning')}</p>
      )}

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
