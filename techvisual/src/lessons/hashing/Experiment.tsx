import { sliderValue } from '../../lesson-kit/text';
import { choice, integer, useSimState } from '../../lesson-kit/simDraft';
import { RadioGroup, Slider } from '../../lesson-kit/controls';
import type { PanelProps } from '../../lesson-kit/StandardLesson';
import { buildTable, linearSearchComparisons, MAX_LOAD, NAMES, type HashFn } from './sim';

const FNS: HashFn[] = ['good', 'firstLetter', 'length'];
const CLUSTERED = 4;
const fmt = (n: number) => n.toFixed(2);

export function Experiment({ text, onInteract }: PanelProps) {
  const [size, setSize] = useSimState('size', 16, integer(4, 32));
  const [count, setCount] = useSimState('count', 12, integer(1, NAMES.length));
  const [fn, setFn] = useSimState<HashFn>('fn', 'good', choice(...FNS));
  const t = buildTable(NAMES.slice(0, count), size, fn);
  const change = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    onInteract();
  };

  const status = t.longestChain >= CLUSTERED ? 'clustered' : t.loadFactor > MAX_LOAD ? 'full' : 'spread';
  const tone = { clustered: 'overloaded', full: 'busy', spread: 'ok' }[status];

  return (
    <div className="experiment">
      <div className="experiment__controls">
        <Slider label={text('exp.size')} value={size} valueText={sliderValue(text, size, 'exp.size.unit')} min={4} max={32} onChange={change(setSize)} testId="hash-size" />
        <Slider label={text('exp.keys')} value={count} valueText={sliderValue(text, count, 'exp.keys.unit')} min={1} max={NAMES.length} onChange={change(setCount)} testId="hash-keys" />
        <RadioGroup<HashFn>
          legend={text('exp.fn')}
          name="hash-fn"
          value={fn}
          options={FNS.map((f) => ({ value: f, label: text(`exp.fn.${f}`) }))}
          onChange={change(setFn)}
        />
      </div>
      <div className="experiment__results">
        <h3>{text('exp.bucketsHeading')}</h3>
        <ol className="buckets" data-testid="hash-buckets">
          {t.buckets.map((b, i) => (
            <li key={i} data-bucket={i} data-count={b.length} className={b.length >= CLUSTERED ? 'is-crowded' : b.length === 0 ? 'is-empty' : undefined}>
              <span className="buckets__index">{i}</span>
              {b.map((k) => <span key={k} className="buckets__key">{k}</span>)}
            </li>
          ))}
        </ol>
        <div
          className="break-it__stats"
          data-testid="hash-stats"
          data-load={fmt(t.loadFactor)}
          data-longest={t.longestChain}
          data-empty={t.emptyBuckets}
          data-avg={fmt(t.avgComparisons)}
        >
          <p>{text('exp.load', { value: fmt(t.loadFactor) })}</p>
          <p className={t.longestChain >= CLUSTERED ? 'is-bad' : undefined}>{text('exp.longest', { value: t.longestChain })}</p>
          <p>{text('exp.empty', { value: t.emptyBuckets })}</p>
          <p>{text('exp.avg', { value: fmt(t.avgComparisons) })}</p>
          <p>{text('exp.linear', { value: fmt(linearSearchComparisons(count)) })}</p>
        </div>
        <p className={`status-line status-line--${tone}`} role="status" data-testid="hash-status" data-status={status}>
          {text(`exp.status.${status}`, { longest: t.longestChain, load: fmt(t.loadFactor), avg: fmt(t.avgComparisons) })}
        </p>
      </div>
    </div>
  );
}
