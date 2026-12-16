import { arrayOf, bool, choice, count, integer, maybe, shape, str, useSimState, where } from '../../lesson-kit/simDraft';
import { ActionButton, RadioGroup, Toggle } from '../../lesson-kit/controls';
import { EventLog, type Tone } from '../../lesson-kit/EventLog';
import type { PanelProps } from '../../lesson-kit/StandardLesson';
import {
  askName, contextView, countTokens, createContextState, FILLERS, MAX_CONTEXT_EVENTS, sendMessage, setSummarise, setWindow, WINDOWS,
  type ContextEventType, type ContextState, type WindowSize,
} from './sim';

const TONES: Record<ContextEventType, Tone> = { sent: 'info', dropped: 'warn', summarised: 'ok', remembered: 'ok', forgot: 'bad', full: 'info' };

const validContext = where(shape<ContextState>({
  window: choice('small', 'large'), summarise: bool, fillersUsed: integer(0, FILLERS.length), n: count,
  messages: arrayOf(shape({
    id: str(8, /^[ua]\d+$/), role: choice('user', 'assistant'), text: str(500),
  }), 2 + 2 * FILLERS.length, 2),
  events: arrayOf(shape({
    n: count, type: choice('sent', 'dropped', 'summarised', 'remembered', 'forgot', 'full'),
    count: maybe(count), tokens: maybe(count),
  }), MAX_CONTEXT_EVENTS),
}), (s) => s.messages.length === 2 + 2 * s.fillersUsed);

export function BreakIt({ text, onInteract, checkpoint }: PanelProps) {
  const [s, setS] = useSimState<ContextState>('s', () => createContextState(), validContext);
  const v = contextView(s);
  const last = [...s.events].reverse().find((e) => e.type === 'remembered' || e.type === 'forgot');
  const status = !last ? 'ready' : last.type;
  const act = (f: (x: ContextState) => ContextState) => () => {
    setS(f);
    onInteract();
  };
  const droppedIds = new Set(v.dropped.map((m) => m.id));

  return (
    <div className="break-it">
      <RadioGroup<WindowSize>
        legend={text('break.window')}
        name="llm-window"
        value={s.window}
        options={(Object.keys(WINDOWS) as WindowSize[]).map((w) => ({ value: w, label: text(`break.window.${w}`, { tokens: WINDOWS[w] }) }))}
        onChange={(w) => setS((x) => setWindow(x, w))}
      />
      <Toggle label={text('break.summarise')} checked={s.summarise} onChange={(on) => setS((x) => setSummarise(x, on))} testId="llm-summarise" />
      <div className="break-it__buttons">
        <ActionButton label={text('break.send')} onClick={act(sendMessage)} disabled={s.fillersUsed >= FILLERS.length} testId="llm-send" />
        <ActionButton label={text('break.ask')} onClick={act(askName)} testId="llm-ask" />
        <ActionButton label={text('break.reset')} onClick={() => setS((x) => createContextState(x.window, x.summarise))} testId="llm-reset" />
      </div>
      <p className="context-meter" data-testid="llm-meter" data-used={v.used} data-limit={v.limit} data-dropped={v.dropped.length}>
        {text('break.meter', { used: v.used, limit: v.limit, dropped: v.dropped.length })}
      </p>
      <ol className="chat" data-testid="llm-chat" aria-label={text('break.chatLabel')}>
        {v.summary && (
          <li className="chat__msg chat__msg--summary" data-role="summary">
            {v.summary} <span className="chat__tokens">{text('break.tokens', { n: countTokens(v.summary) })}</span>
          </li>
        )}
        {s.messages.map((m) => {
          const out = droppedIds.has(m.id);
          return (
            <li key={m.id} className={`chat__msg chat__msg--${m.role}${out ? ' is-dropped' : ''}`} data-role={m.role} data-in-window={!out}>
              {out && <span className="visually-hidden">{text('break.droppedLabel')} </span>}
              {m.text} <span className="chat__tokens">{text('break.tokens', { n: countTokens(m.text) })}</span>
            </li>
          );
        })}
      </ol>
      <p
        className={`status-line status-line--${status === 'forgot' ? 'overloaded' : status === 'remembered' ? 'ok' : 'busy'}`}
        role="status"
        data-testid="llm-break-status"
        data-status={status}
      >
        {text(`break.status.${status}`)}
      </p>
      <EventLog
        heading={text('break.logHeading')}
        empty={text('break.logEmpty')}
        testId="llm-log"
        items={s.events.map((e) => ({
          key: String(e.n),
          type: e.type,
          tone: TONES[e.type],
          text: text(`break.event.${e.type}`, { n: e.n, count: e.count ?? 0, tokens: e.tokens ?? 0 }),
        }))}
      />
      {checkpoint?.(status === 'forgot', status === 'remembered' && s.summarise)}
    </div>
  );
}
