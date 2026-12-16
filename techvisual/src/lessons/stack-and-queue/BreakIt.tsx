import { sliderValue } from '../../lesson-kit/text';
import { arrayOf, bool, choice, count, integer, maybe, shape, useSimState } from '../../lesson-kit/simDraft';
import { ActionButton, Slider, Toggle } from '../../lesson-kit/controls';
import { EventLog } from '../../lesson-kit/EventLog';
import type { PanelProps } from '../../lesson-kit/StandardLesson';
import { factorialIterative, logCall, MAX_CALL_EVENTS, MAX_N, runFactorial, STACK_LIMIT, type CallEvent } from './sim';

const validCall = shape<CallEvent>({
  n: count, arg: integer(1, MAX_N), outcome: choice('returned', 'overflow'),
  frames: arrayOf(integer(-STACK_LIMIT, MAX_N), STACK_LIMIT), depth: integer(1, STACK_LIMIT + 1),
  result: maybe(integer(1, factorialIterative(MAX_N))),
});

export function BreakIt({ text, onInteract, checkpoint }: PanelProps) {
  const [n, setN] = useSimState('n', 5, integer(1, MAX_N));
  const [baseCase, setBaseCase] = useSimState('baseCase', true, bool);
  const [iterative, setIterative] = useSimState('iterative', false, bool);
  const [events, setEvents] = useSimState<CallEvent[]>('events', [], arrayOf(validCall, MAX_CALL_EVENTS));
  const opts = { n, baseCase, iterative };
  const [didRun, setRan] = useSimState('didRun', false, bool);
  const ran = didRun ? runFactorial(opts) : null;
  const reset = () => setRan(false);
  const code = iterative ? 'break.code.loop' : baseCase ? 'break.code.recursive' : 'break.code.noBase';

  return (
    <div className="break-it">
      <Slider label={text('break.n')} value={n} valueText={sliderValue(text, n, 'break.n.unit')} min={1} max={MAX_N} onChange={(v) => { setN(v); reset(); }} testId="cs-n" />
      <Toggle label={text('break.baseCase')} checked={baseCase} onChange={(on) => { setBaseCase(on); reset(); }} testId="cs-base" />
      <Toggle label={text('break.loop')} checked={iterative} onChange={(on) => { setIterative(on); reset(); }} testId="cs-loop" />
      <pre className="code-block" aria-label={text('break.codeLabel')}>
        <code>{text(code)}</code>
      </pre>
      <div className="break-it__buttons code-buttons">
        <ActionButton
          tone="danger"
          label={text('break.call', { n })}
          onClick={() => {
            setRan(true);
            setEvents((e) => logCall(e, opts));
            onInteract();
          }}
          testId="cs-call"
        />
      </div>
      <h3>{text('break.stackHeading', { limit: STACK_LIMIT })}</h3>
      <ol
        className={`stack-view stack-view--calls${ran?.outcome === 'overflow' ? ' is-overflow' : ''}`}
        data-testid="cs-stack"
        data-depth={ran?.depth ?? 0}
        data-outcome={ran?.outcome ?? 'none'}
        aria-label={text('break.stackHeading', { limit: STACK_LIMIT })}
      >
        {ran?.outcome === 'overflow' && <li className="is-error">{text('break.overflowFrame')}</li>}
        {ran && [...ran.frames].reverse().map((k, i) => (
          <li key={i}>
            <code>{iterative ? text('break.loopFrame', { n: k }) : `factorial(${k})`}</code>
          </li>
        ))}
        {!ran && <li className="is-empty">{text('break.notRun')}</li>}
      </ol>
      {ran && (
        <p
          className={`status-line status-line--${ran.outcome === 'overflow' ? 'overloaded' : 'ok'}`}
          role="status"
          data-testid="cs-status"
          data-outcome={ran.outcome}
        >
          {ran.outcome === 'overflow'
            ? text('break.status.overflow', { limit: STACK_LIMIT })
            : text('break.status.returned', { n, result: ran.result ?? 0, depth: ran.depth })}
        </p>
      )}
      <EventLog
        heading={text('break.logHeading')}
        empty={text('break.logEmpty')}
        testId="cs-log"
        items={events.map((e) => ({
          key: String(e.n),
          type: e.outcome,
          tone: e.outcome === 'overflow' ? 'bad' : 'ok',
          text: text(`break.event.${e.outcome}`, { n: e.n, arg: e.arg, depth: e.depth, result: e.result ?? 0 }),
        }))}
      />
      {checkpoint?.(ran?.outcome === 'overflow', ran?.result === 120 && n === 5 && baseCase && !iterative)}
    </div>
  );
}
