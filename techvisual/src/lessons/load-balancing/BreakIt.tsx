import { arrayOf, bool, choice, count, integer, maybe, shape, useSimState, where } from '../../lesson-kit/simDraft';
import { useEffect, useState } from 'react';
import { ActionButton, Toggle } from '../../lesson-kit/controls';
import { EventLog, type Tone } from '../../lesson-kit/EventLog';
import type { PanelProps } from '../../lesson-kit/StandardLesson';
import {
  crashServer, createBreakState, FAIL_THRESHOLD, MAX_EVENTS, PASS_THRESHOLD, restartServer, setHealthChecks, tick, type BreakEvent,
} from './sim';

const SERVER_IDS = ['s1', 's2', 's3'];
const TONES: Record<BreakEvent['type'], Tone> = {
  crashed: 'bad', checkFailed: 'bad', noServers: 'bad', removed: 'warn', restarted: 'ok', checkPassed: 'ok', added: 'ok',
};
const RUN_INTERVAL_MS = 1200;

const traffic = shape({ ok: count, failed: count });
const validServers = where(shape<ReturnType<typeof createBreakState>>({
  second: count, healthChecks: bool, rrPointer: integer(0, SERVER_IDS.length - 1), last: traffic, totals: traffic,
  servers: arrayOf(shape({
    id: choice(...SERVER_IDS), up: bool, inRotation: bool, failStreak: count, passStreak: count,
    sent: count, served: count,
  }), SERVER_IDS.length, SERVER_IDS.length),
  events: arrayOf(shape({
    second: count, type: choice('crashed', 'restarted', 'checkFailed', 'checkPassed', 'removed', 'added', 'noServers'),
    server: maybe(choice(...SERVER_IDS)), count: maybe(count),
  }), MAX_EVENTS),
}), (s) => s.servers.every((server, i) => server.id === SERVER_IDS[i]));

export function BreakIt({ text, onInteract, checkpoint }: PanelProps) {
  const [state, setState] = useSimState('state', () => createBreakState(SERVER_IDS), validServers);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setState(tick), RUN_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [running, setState]);

  const name = (id?: string) => (id ? text(`node.${id}`) : '');
  const describe = (e: BreakEvent) =>
    text(`break.event.${e.type}`, {
      second: e.second,
      server: name(e.server),
      count: e.count ?? 0,
      threshold: e.type === 'checkPassed' ? PASS_THRESHOLD : FAIL_THRESHOLD,
    });

  return (
    <div className="break-it">
      <div className="break-it__toolbar">
        <Toggle
          label={text('break.healthChecks')}
          checked={state.healthChecks}
          onChange={(on) => {
            setState((s) => setHealthChecks(s, on));
            onInteract();
          }}
          testId="break-health-checks"
        />
        <div className="break-it__buttons">
          <ActionButton label={text('break.nextSecond')} onClick={() => setState(tick)} testId="break-next" />
          <ActionButton
            label={running ? text('break.pause') : text('break.play')}
            onClick={() => setRunning((r) => !r)}
            testId="break-run"
          />
          <ActionButton
            label={text('break.reset')}
            onClick={() => {
              setRunning(false);
              setState(createBreakState(SERVER_IDS));
            }}
            testId="break-reset"
          />
        </div>
      </div>

      {!state.healthChecks && (
        <p className="status-line status-line--busy" role="note" data-testid="break-no-checks">
          {text('break.noChecksWarning')}
        </p>
      )}

      <table className="break-it__table">
        <caption className="visually-hidden">{text('break.serversHeading')}</caption>
        <thead>
          <tr>
            <th scope="col">{text('break.colServer')}</th>
            <th scope="col">{text('break.colStatus')}</th>
            <th scope="col">{text('break.colRotation')}</th>
            <th scope="col">{text('break.colServed')}</th>
            <th scope="col">{text('break.colAction')}</th>
          </tr>
        </thead>
        <tbody>
          {state.servers.map((s) => (
            <tr key={s.id} data-testid={`break-row-${s.id}`} data-up={s.up} data-in-rotation={s.inRotation}>
              <th scope="row">{name(s.id)}</th>
              <td data-label={text('break.colStatus')}>
                <span className={`pill pill--${s.up ? 'ok' : 'bad'}`}>{s.up ? text('break.running') : text('break.crashed')}</span>
              </td>
              <td data-label={text('break.colRotation')}>
                <span className={`pill pill--${s.inRotation ? 'ok' : 'muted'}`}>{s.inRotation ? text('break.yes') : text('break.no')}</span>
              </td>
              <td className="num" data-label={text('break.colServed')}>{text('break.answered', { served: s.served, sent: s.sent })}</td>
              <td className="break-it__action">
                {s.up ? (
                  <ActionButton
                    tone="danger"
                    label={text('break.crash', { server: name(s.id) })}
                    onClick={() => {
                      setState((st) => crashServer(st, s.id));
                      onInteract();
                    }}
                    testId={`break-crash-${s.id}`}
                  />
                ) : (
                  <ActionButton
                    tone="success"
                    label={text('break.restart', { server: name(s.id) })}
                    onClick={() => setState((st) => restartServer(st, s.id))}
                    testId={`break-restart-${s.id}`}
                  />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="break-it__stats">
        <p data-testid="break-time">{text('break.time', { second: state.second })}</p>
        <p data-testid="break-last" data-failed={state.last.failed} className={state.last.failed > 0 ? 'is-bad' : undefined}>
          {text('break.lastSecond', state.last)}
        </p>
        <p data-testid="break-totals">{text('break.totals', state.totals)}</p>
      </div>

      <EventLog
        heading={text('break.logHeading')}
        empty={text('break.logEmpty')}
        testId="break-log"
        items={state.events.map((e, i) => ({ key: `${e.second}-${i}-${e.type}`, type: e.type, tone: TONES[e.type], text: describe(e) }))}
      />
      {checkpoint?.(state.last.failed > 0, state.second > 0 && state.last.ok > 0 && state.last.failed === 0 && state.servers.every(s => s.up && s.inRotation))}
    </div>
  );
}
