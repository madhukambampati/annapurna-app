import { arrayOf, bool, choice, count, integer, maybe, shape, str, useSimState } from '../../lesson-kit/simDraft';
import { ActionButton, Toggle } from '../../lesson-kit/controls';
import { EventLog, type Tone } from '../../lesson-kit/EventLog';
import type { PanelProps } from '../../lesson-kit/StandardLesson';
import {
  breakLoadFactor, chainLengths, createBreakState, hasLostEntry, insertBatch, MAX_HASH_EVENTS, MUTATED_KEY, mutateKey, NAMES, runLookup, setImmutable, setResize,
  type BreakState, type HashEventType,
} from './sim';

const TONES: Record<HashEventType, Tone> = { inserted: 'info', resized: 'ok', found: 'ok', lost: 'bad', mutated: 'warn', blocked: 'ok', full: 'info' };
const SLOW_CHAIN = 4;

const validTable = shape<BreakState>({
  size: choice(4, 8, 16, 32, 64, 128), resize: bool, immutable: bool,
  entries: arrayOf(shape({ key: choice(...NAMES, MUTATED_KEY), value: integer(1, NAMES.length), hash: count }), NAMES.length),
  events: arrayOf(shape({
    n: count, type: choice('inserted', 'resized', 'found', 'lost', 'mutated', 'blocked', 'full'),
    count: maybe(count), size: maybe(count), comparisons: maybe(count), key: maybe(str(64)),
  }), MAX_HASH_EVENTS),
});

export function BreakIt({ text, onInteract, checkpoint }: PanelProps) {
  const [s, setS] = useSimState<BreakState>('s', () => createBreakState(), validTable);
  const lengths = chainLengths(s);
  const longest = Math.max(0, ...lengths);
  const lost = hasLostEntry(s);
  const status = lost ? 'lost' : longest >= SLOW_CHAIN ? 'slow' : 'ok';
  const doAct = (f: (x: BreakState) => BreakState) => () => {
    setS(f);
    onInteract();
  };
  const stored = s.entries.some((e) => e.key === NAMES[0]) || lost;

  return (
    <div className="break-it">
      <Toggle label={text('break.resize')} checked={s.resize} onChange={(on) => setS((x) => setResize(x, on))} testId="hash-resize" />
      <Toggle label={text('break.immutable')} checked={s.immutable} onChange={(on) => setS((x) => setImmutable(x, on))} testId="hash-immutable" />
      <div className="break-it__buttons code-buttons">
        <ActionButton label={text('break.insert')} onClick={doAct(insertBatch)} testId="hash-insert" />
        <ActionButton tone="danger" label={text('break.mutate')} onClick={doAct(mutateKey)} disabled={!stored} testId="hash-mutate" />
        <ActionButton label={text('break.lookup')} onClick={doAct((x) => runLookup(x, NAMES[0]))} testId="hash-lookup" />
        <ActionButton label={text('break.reset')} onClick={() => setS((x) => createBreakState(x.resize, x.immutable))} testId="hash-reset" />
      </div>
      <div
        className="break-it__stats"
        data-testid="hash-break-stats"
        data-size={s.size}
        data-count={s.entries.length}
        data-longest={longest}
      >
        <p>{text('break.size', { size: s.size })}</p>
        <p>{text('break.count', { count: s.entries.length })}</p>
        <p>{text('break.load', { load: breakLoadFactor(s).toFixed(2) })}</p>
        <p className={longest >= SLOW_CHAIN ? 'is-bad' : undefined}>{text('break.longest', { longest })}</p>
      </div>
      <div className="chain-bars" role="img" aria-label={text('break.chainsLabel', { lengths: lengths.join(', ') })} data-testid="hash-chains">
        {lengths.map((l, i) => (
          <span key={i} data-length={l} className={l >= SLOW_CHAIN ? 'is-long' : undefined} style={{ height: `${0.25 + l * 0.6}rem` }} />
        ))}
      </div>
      <p className={`status-line status-line--${status === 'ok' ? 'ok' : status === 'slow' ? 'busy' : 'overloaded'}`} role="status" data-testid="hash-break-status" data-status={status}>
        {text(`break.status.${status}`, { longest })}
      </p>
      <EventLog
        heading={text('break.logHeading')}
        empty={text('break.logEmpty')}
        testId="hash-log"
        items={s.events.map((e) => ({
          key: String(e.n),
          type: e.type,
          tone: TONES[e.type],
          text: text(`break.event.${e.type}`, { n: e.n, count: e.count ?? 0, size: e.size ?? 0, key: e.key ?? '', comparisons: e.comparisons ?? 0 }),
        }))}
      />
      {checkpoint?.(lost, s.immutable && s.events.some(e => e.type === 'blocked') && !lost)}
    </div>
  );
}
