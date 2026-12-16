import { arrayOf, bool, choice, count, integer, maybe, shape, str, useSimState, where } from '../../lesson-kit/simDraft';
import { ActionButton, Toggle } from '../../lesson-kit/controls';
import { EventLog, Pill, type Tone } from '../../lesson-kit/EventLog';
import type { PanelProps } from '../../lesson-kit/StandardLesson';
import {
  crash, createLifecycle, MAX_CONTAINERS, MAX_LIFECYCLE_EVENTS, remove, run, setMountVolume, setRestartPolicy, start, tick, writeFile,
  type LifecycleEvent, type LifecycleState,
} from './sim';

const TONES: Record<LifecycleEvent['type'], Tone> = {
  created: 'info', wroteLayer: 'info', wroteVolume: 'info', crashed: 'bad', started: 'ok', autoRestarted: 'ok', removed: 'warn',
};

const webId = str(16, /^web-[1-9]\d{0,9}$/);
const validLifecycle = where(shape<LifecycleState>({
  containers: arrayOf(shape({
    id: webId, status: choice('running', 'exited'), files: count, usesVolume: bool, restarts: count,
  }), MAX_CONTAINERS),
  volumeFiles: count, mountVolume: bool, restartPolicy: bool, nextNumber: integer(1),
  events: arrayOf(shape({
    type: choice('created', 'wroteLayer', 'wroteVolume', 'crashed', 'started', 'autoRestarted', 'removed'),
    container: webId, count: maybe(count),
  }), MAX_LIFECYCLE_EVENTS),
}), (s) => new Set(s.containers.map((c) => c.id)).size === s.containers.length
  && s.containers.every((c) => Number(c.id.slice(4)) < s.nextNumber));

export function BreakIt({ text, onInteract }: PanelProps) {
  const [s, setS] = useSimState('s', createLifecycle, validLifecycle);
  const act = (fn: (x: LifecycleState) => LifecycleState) => {
    setS(fn);
    onInteract();
  };

  return (
    <div className="break-it">
      <div className="break-it__toolbar">
        <div>
          <Toggle label={text('break.restartPolicy')} checked={s.restartPolicy} onChange={(v) => act((x) => setRestartPolicy(x, v))} testId="break-restart-policy" />
          <Toggle label={text('break.mountVolume')} checked={s.mountVolume} onChange={(v) => act((x) => setMountVolume(x, v))} testId="break-volume" />
        </div>
        <div className="break-it__buttons">
          <ActionButton label={text('break.run')} onClick={() => act(run)} disabled={s.containers.length >= MAX_CONTAINERS} testId="break-run-container" />
          <ActionButton label={text('break.wait')} onClick={() => act(tick)} testId="break-wait" />
          <ActionButton label={text('break.reset')} onClick={() => setS(createLifecycle())} testId="break-reset" />
        </div>
      </div>

      <div className="storage-row">
        <p className="storage-card" data-testid="break-image">
          <strong>{text('break.image')}</strong> <Pill tone="info">{text('break.imageUnchanged')}</Pill>
        </p>
        <p className="storage-card" data-testid="break-volume-files" data-files={s.volumeFiles}>
          <strong>{text('break.volume')}</strong> {text('break.files', { count: s.volumeFiles })}
        </p>
      </div>

      {s.containers.length === 0 ? (
        <p className="experiment__note" data-testid="break-no-containers">{text('break.noContainers')}</p>
      ) : (
        <ul className="container-list">
          {s.containers.map((c) => (
            <li key={c.id} className="container-card" data-testid={`container-${c.id}`} data-status={c.status} data-files={c.files}>
              <div className="container-card__head">
                <strong>{c.id}</strong>
                <Pill tone={c.status === 'running' ? 'ok' : 'bad'}>{text(`break.status.${c.status}`)}</Pill>
              </div>
              <p className="container-card__info">
                {c.usesVolume ? text('break.usesVolume') : text('break.layerFiles', { count: c.files })}
                {c.restarts > 0 && <> · {text('break.restarts', { count: c.restarts })}</>}
              </p>
              <div className="break-it__buttons">
                <ActionButton label={text('break.write')} onClick={() => act((x) => writeFile(x, c.id))} disabled={c.status !== 'running'} testId={`write-${c.id}`} />
                {c.status === 'running' ? (
                  <ActionButton tone="danger" label={text('break.crash')} onClick={() => act((x) => crash(x, c.id))} testId={`crash-${c.id}`} />
                ) : (
                  <ActionButton tone="success" label={text('break.start')} onClick={() => act((x) => start(x, c.id))} testId={`start-${c.id}`} />
                )}
                <ActionButton label={text('break.remove')} onClick={() => act((x) => remove(x, c.id))} testId={`remove-${c.id}`} />
              </div>
            </li>
          ))}
        </ul>
      )}

      <EventLog
        heading={text('break.logHeading')}
        empty={text('break.logEmpty')}
        testId="break-log"
        items={s.events.map((e, i) => ({
          key: `${i}-${e.type}-${e.container}-${s.events.length}`,
          type: e.type,
          tone: TONES[e.type],
          text: text(e.type === 'created' && e.count !== undefined ? 'break.event.createdVolume' : `break.event.${e.type}`, {
            container: e.container,
            count: e.count ?? 0,
          }),
        }))}
      />
    </div>
  );
}
