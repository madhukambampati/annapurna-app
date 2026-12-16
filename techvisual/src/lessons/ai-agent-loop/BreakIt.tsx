import { arrayOf, bool, choice, count, maybe, shape, useSimState } from '../../lesson-kit/simDraft';
import { ActionButton, Toggle } from '../../lesson-kit/controls';
import { EventLog, type Tone } from '../../lesson-kit/EventLog';
import type { PanelProps } from '../../lesson-kit/StandardLesson';
import {
  createAgentState, MAX_AGENT_EVENTS, OUTCOMES, readInjectedPage, RUNAWAY_CAP, runReminder, setApproval, setStepLimit, setWeatherDown, STEP_LIMIT,
  type AgentEventType, type AgentState,
} from './sim';

const TONES: Record<AgentEventType, Tone> = { done: 'ok', stopped: 'warn', runaway: 'bad', injected: 'bad', blocked: 'ok', down: 'warn', up: 'info' };
const STATUS_TONE: Record<AgentEventType | 'ready', string> = {
  ready: 'busy', done: 'ok', stopped: 'busy', blocked: 'ok', runaway: 'overloaded', injected: 'overloaded', down: 'busy', up: 'busy',
};

const validAgent = shape<AgentState>({
  stepLimit: bool, approval: bool, weatherDown: bool, totalCalls: count, n: count,
  events: arrayOf(shape({
    n: count, type: choice('done', 'stopped', 'runaway', 'injected', 'blocked', 'down', 'up'), calls: maybe(count),
  }), MAX_AGENT_EVENTS),
});

export function BreakIt({ text, onInteract, checkpoint }: PanelProps) {
  const [s, setS] = useSimState<AgentState>('s', () => createAgentState(), validAgent);
  const last = s.events.filter((e) => OUTCOMES.includes(e.type)).at(-1);
  const status = last?.type ?? 'ready';
  const act = (f: (x: AgentState) => AgentState) => () => {
    setS(f);
    onInteract();
  };

  return (
    <div className="break-it">
      <Toggle label={text('break.limit', { max: STEP_LIMIT })} checked={s.stepLimit} onChange={(on) => setS((x) => setStepLimit(x, on))} testId="agent-limit" />
      <Toggle label={text('break.approval')} checked={s.approval} onChange={(on) => setS((x) => setApproval(x, on))} testId="agent-approval" />
      <div className="break-it__buttons">
        <ActionButton label={text('break.run')} onClick={act(runReminder)} testId="agent-run" />
        {s.weatherDown ? (
          <ActionButton tone="success" label={text('break.up')} onClick={act((x) => setWeatherDown(x, false))} testId="agent-weather" />
        ) : (
          <ActionButton tone="danger" label={text('break.down')} onClick={act((x) => setWeatherDown(x, true))} testId="agent-weather" />
        )}
        <ActionButton tone="danger" label={text('break.inject')} onClick={act(readInjectedPage)} testId="agent-inject" />
        <ActionButton label={text('break.reset')} onClick={() => setS((x) => createAgentState(x.stepLimit, x.approval))} testId="agent-reset" />
      </div>
      <div className="break-it__stats" data-testid="agent-break-stats" data-total={s.totalCalls} data-weather={s.weatherDown ? 'down' : 'up'}>
        <p className={s.weatherDown ? 'is-bad' : undefined}>{text(s.weatherDown ? 'break.weatherDown' : 'break.weatherUp')}</p>
        <p>{text('break.total', { calls: s.totalCalls })}</p>
      </div>
      <p className={`status-line status-line--${STATUS_TONE[status]}`} role="status" data-testid="agent-break-status" data-status={status}>
        {text(`break.status.${status}`, { max: STEP_LIMIT, cap: RUNAWAY_CAP })}
      </p>
      <EventLog
        heading={text('break.logHeading')}
        empty={text('break.logEmpty')}
        testId="agent-log"
        items={s.events.map((e) => ({ key: String(e.n), type: e.type, tone: TONES[e.type], text: text(`break.event.${e.type}`, { n: e.n, calls: e.calls ?? 0 }) }))}
      />
      {checkpoint?.(status === 'runaway', status === 'done' && !s.weatherDown)}
    </div>
  );
}
