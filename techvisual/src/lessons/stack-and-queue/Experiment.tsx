import { arrayOf, choice, count, integer, maybe, shape, useSimState, where } from '../../lesson-kit/simDraft';
import { ActionButton } from '../../lesson-kit/controls';
import type { PanelProps } from '../../lesson-kit/StandardLesson';
import { addBoth, CAPACITY, createSq, MAX_REMOVED, MAX_SQ_EVENTS, peekQueue, peekStack, removeBoth, type SqState } from './sim';

const validQueue = where(shape<SqState>({
  stack: arrayOf(count, CAPACITY), queue: arrayOf(count, CAPACITY), next: integer(1),
  stackOut: arrayOf(count, MAX_REMOVED), queueOut: arrayOf(count, MAX_REMOVED),
  events: arrayOf(shape({
    n: count, type: choice('added', 'removed', 'empty', 'full'),
    value: maybe(count), fromStack: maybe(count), fromQueue: maybe(count),
  }), MAX_SQ_EVENTS),
}), (s) => s.stack.length === s.queue.length && s.stackOut.length === s.queueOut.length);

export function Experiment({ text, onInteract }: PanelProps) {
  const [s, setS] = useSimState<SqState>('s', createSq, validQueue);
  const run = (f: (x: SqState) => SqState) => () => {
    setS(f);
    onInteract();
  };
  const last = s.events.at(-1);
  const top = peekStack(s);
  const front = peekQueue(s);

  return (
    <div className="experiment">
      <div className="experiment__controls">
        <div className="break-it__buttons code-buttons">
          <ActionButton tone="success" label={text('exp.add', { value: s.next })} onClick={run(addBoth)} testId="sq-add" />
          <ActionButton label={text('exp.remove')} onClick={run(removeBoth)} testId="sq-remove" />
          <ActionButton label={text('exp.reset')} onClick={() => setS(createSq())} testId="sq-reset" />
        </div>
        <p className="experiment__note">{text('exp.hint')}</p>
      </div>
      <div className="experiment__results">
        <div className="sq-columns">
          <section aria-labelledby="sq-stack-h">
            <h3 id="sq-stack-h">{text('exp.stackHeading')}</h3>
            <p className="experiment__note">{text('exp.stackRule')}</p>
            <ol className="stack-view" data-testid="sq-stack" data-items={s.stack.join(',')} aria-label={text('exp.stackHeading')}>
              {[...s.stack].reverse().map((v, i) => (
                <li key={v} className={i === 0 ? 'is-top' : undefined}>
                  {v}
                  {i === 0 && <span className="stack-view__tag">{text('exp.top')}</span>}
                </li>
              ))}
              {s.stack.length === 0 && <li className="is-empty">{text('exp.empty')}</li>}
            </ol>
            <p className="figure-line">{text('exp.peekStack', { value: top ?? '–' })}</p>
            <p className="figure-line" data-testid="sq-stack-out" data-items={s.stackOut.join(',')}>
              {text('exp.stackOut', { values: s.stackOut.join(', ') || '–' })}
            </p>
          </section>
          <section aria-labelledby="sq-queue-h">
            <h3 id="sq-queue-h">{text('exp.queueHeading')}</h3>
            <p className="experiment__note">{text('exp.queueRule')}</p>
            <ol className="queue-view" data-testid="sq-queue" data-items={s.queue.join(',')} aria-label={text('exp.queueHeading')}>
              {s.queue.map((v, i) => (
                <li key={v} className={i === 0 ? 'is-top' : undefined}>
                  {v}
                  {i === 0 && <span className="stack-view__tag">{text('exp.front')}</span>}
                </li>
              ))}
              {s.queue.length === 0 && <li className="is-empty">{text('exp.empty')}</li>}
            </ol>
            <p className="figure-line">{text('exp.peekQueue', { value: front ?? '–' })}</p>
            <p className="figure-line" data-testid="sq-queue-out" data-items={s.queueOut.join(',')}>
              {text('exp.queueOut', { values: s.queueOut.join(', ') || '–' })}
            </p>
          </section>
        </div>
        <p
          className={`status-line status-line--${last?.type === 'empty' || last?.type === 'full' ? 'busy' : 'ok'}`}
          role="status"
          data-testid="sq-status"
          data-type={last?.type ?? 'none'}
        >
          {last
            ? text(`exp.event.${last.type}`, { value: last.value ?? 0, fromStack: last.fromStack ?? 0, fromQueue: last.fromQueue ?? 0 })
            : text('exp.event.none')}
        </p>
      </div>
    </div>
  );
}
