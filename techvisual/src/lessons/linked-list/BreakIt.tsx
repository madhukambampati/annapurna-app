import { arrayOf, bool, choice, count, nullable, shape, str, useSimState } from '../../lesson-kit/simDraft';
import { ActionButton, Toggle } from '../../lesson-kit/controls';
import { EventLog, type Tone } from '../../lesson-kit/EventLog';
import type { PanelProps } from '../../lesson-kit/StandardLesson';
import { createList, insertAfter, lostNodes, makeCycle, NEW_VALUE, reachable, traverse } from './sim';

type EventType = 'insertRight' | 'insertWrong' | 'cycle' | 'done' | 'stuck' | 'detected';
interface LlEvent {
  n: number;
  type: EventType;
  values: string;
  start: number;
}
const TONES: Record<EventType, Tone> = { insertRight: 'ok', insertWrong: 'bad', cycle: 'warn', done: 'ok', stuck: 'bad', detected: 'ok' };
const MAX_EVENTS = 6;

const changeType = choice('insertRight', 'insertWrong', 'cycle');
type Change = 'insertRight' | 'insertWrong' | 'cycle';
const validEvent = shape<LlEvent>({
  n: count, type: choice('insertRight', 'insertWrong', 'cycle', 'done', 'stuck', 'detected'),
  values: str(100), start: count,
});

export function BreakIt({ text, onInteract, checkpoint }: PanelProps) {
  // Only replay the two possible edits. Never follow pointers supplied by storage.
  const [changes, setChanges] = useSimState<Change[]>('changes', [], arrayOf(changeType, 2));
  const list = changes.reduce((l, action) => action === 'cycle' ? makeCycle(l) : insertAfter(l, action === 'insertRight'), createList());
  const [detect, setDetect] = useSimState('detect', false, bool);
  const [events, setEvents] = useSimState<LlEvent[]>('events', [], arrayOf(validEvent, MAX_EVENTS));
  const [lastDetect, setLast] = useSimState<boolean | null>('lastDetect', null, nullable(bool));
  const last = lastDetect === null ? null : traverse(list, lastDetect);
  const { order, cycle } = reachable(list);
  const lost = lostNodes(list);
  const inserted = list.nodes[NEW_VALUE] !== undefined;
  const loopTarget = cycle ? list.nodes[order.at(-1)!]!.next : null;
  const status = lost.length ? 'lost' : cycle ? 'cycle' : 'ok';

  const record = (type: EventType, values = '', start = 0) =>
    setEvents((e) => [...e, { n: (e.at(-1)?.n ?? 0) + 1, type, values, start }].slice(-MAX_EVENTS));
  const change = (type: Change) => {
    setChanges((edits) => [...edits, type]);
    setLast(null);
    record(type);
    onInteract();
  };

  return (
    <div className="break-it">
      <Toggle label={text('break.detect')} checked={detect} onChange={setDetect} testId="ll-detect" />
      <div className="break-it__buttons code-buttons">
        <ActionButton tone="danger" label={text('break.insertWrong')} onClick={() => change('insertWrong')} disabled={inserted} testId="ll-insert-wrong" />
        <ActionButton tone="success" label={text('break.insertRight')} onClick={() => change('insertRight')} disabled={inserted} testId="ll-insert-right" />
        <ActionButton tone="danger" label={text('break.cycle')} onClick={() => change('cycle')} disabled={cycle} testId="ll-cycle" />
        <ActionButton
          label={text('break.traverse')}
          onClick={() => {
            const t = traverse(list, detect);
            setLast(detect);
            record(t.outcome, t.printed.join(' ') + (t.outcome === 'stuck' ? ' …' : ''), t.cycleStart ?? 0);
            onInteract();
          }}
          testId="ll-traverse"
        />
        <ActionButton label={text('break.reset')} onClick={() => { setChanges([]); setLast(null); setEvents([]); }} testId="ll-reset" />
      </div>
      <h3>{text('break.listHeading')}</h3>
      <ol className="chain" data-testid="ll-chain" data-order={order.join(',')} data-cycle={cycle} aria-label={text('break.listHeading')}>
        <li className="chain__head"><span className="chain__box">head</span></li>
        {order.map((v) => (
          <li key={v} className={v === NEW_VALUE ? 'is-new' : undefined}><span className="chain__box">{v}</span></li>
        ))}
        <li className={cycle ? 'chain__loop' : 'chain__null'}>{cycle ? text('break.loopsTo', { value: loopTarget ?? '' }) : 'null'}</li>
      </ol>
      <p className="figure-line" data-testid="ll-lost" data-lost={lost.join(',')}>
        {lost.length ? text('break.lost', { values: lost.join(', ') }) : text('break.noneLost')}
      </p>
      {last && (
        <p className="code-line" data-testid="ll-output" data-outcome={last.outcome}>
          <code>{text('break.output', { values: last.printed.join(' ') + (last.outcome === 'stuck' ? ' …' : '') })}</code>
        </p>
      )}
      <p className={`status-line status-line--${status === 'ok' ? 'ok' : 'overloaded'}`} role="status" data-testid="ll-status" data-status={status}>
        {text(`break.status.${status}`, { values: lost.join(', ') })}
      </p>
      <EventLog
        heading={text('break.logHeading')}
        empty={text('break.logEmpty')}
        testId="ll-log"
        items={events.map((e) => ({
          key: String(e.n),
          type: e.type,
          tone: TONES[e.type],
          text: text(`break.event.${e.type}`, { n: e.n, values: e.values, start: e.start }),
        }))}
      />
      {checkpoint?.(lost.length > 0, lost.length === 0 && inserted && !cycle)}
    </div>
  );
}
