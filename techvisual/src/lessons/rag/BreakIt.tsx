import { arrayOf, bool, choice, count, maybe, nullable, shape, str, useSimState } from '../../lesson-kit/simDraft';
import { ActionButton, Toggle } from '../../lesson-kit/controls';
import { EventLog, type Tone } from '../../lesson-kit/EventLog';
import type { PanelProps } from '../../lesson-kit/StandardLesson';
import {
  ask, createRagState, daysFor, LEAVE_QUESTION, MAX_RAG_EVENTS, reindex, removeFromIndex, setRag, setStrict, updatePolicy,
  type Outcome, type RagEventType, type RagState,
} from './sim';

const TONES: Record<RagEventType, Tone> = { correct: 'ok', stale: 'bad', hallucinated: 'bad', refused: 'warn', updated: 'info', reindexed: 'ok', removed: 'warn' };
const STATUS_TONE: Record<Outcome | 'ready', string> = { ready: 'busy', correct: 'ok', refused: 'busy', stale: 'overloaded', hallucinated: 'overloaded' };

const validRag = shape<RagState>({
  rag: bool, strict: bool, docVersion: choice(1, 2), indexVersion: nullable(choice(1, 2)), n: count,
  events: arrayOf(shape({
    n: count, type: choice('correct', 'stale', 'hallucinated', 'refused', 'updated', 'reindexed', 'removed'),
    days: maybe(nullable(count)), source: maybe(nullable(str(64))),
  }), MAX_RAG_EVENTS),
});

export function BreakIt({ text, onInteract }: PanelProps) {
  const [s, setS] = useSimState<RagState>('s', () => createRagState(), validRag);
  const lastAnswer = s.events.filter((e) => ['correct', 'stale', 'hallucinated', 'refused'].includes(e.type)).at(-1);
  const lastOutcome = lastAnswer?.type as Outcome | undefined;
  const act = (f: (x: RagState) => RagState) => () => {
    setS(f);
    onInteract();
  };
  const indexLabel = s.indexVersion === null ? text('break.indexMissing') : text('break.indexDays', { days: daysFor(s.indexVersion) });

  return (
    <div className="break-it">
      <p className="synthetic-note" data-testid="rag-break-synthetic">{text('break.synthetic')}</p>
      <Toggle label={text('break.rag')} checked={s.rag} onChange={(on) => setS((x) => setRag(x, on))} testId="rag-on" />
      <Toggle label={text('break.strict')} checked={s.strict} onChange={(on) => setS((x) => setStrict(x, on))} testId="rag-strict" />
      <div className="break-it__buttons">
        <ActionButton label={text('break.ask', { question: LEAVE_QUESTION.text })} onClick={act(ask)} testId="rag-ask" />
        <ActionButton label={text('break.update')} onClick={act(updatePolicy)} disabled={s.docVersion === 2} testId="rag-update" />
        <ActionButton tone="danger" label={text('break.remove')} onClick={act(removeFromIndex)} disabled={s.indexVersion === null} testId="rag-remove" />
        <ActionButton tone="success" label={text('break.reindex')} onClick={act(reindex)} testId="rag-reindex" />
        <ActionButton label={text('break.reset')} onClick={() => setS((x) => createRagState(x.rag, x.strict))} testId="rag-reset" />
      </div>
      <div className="break-it__stats" data-testid="rag-break-stats" data-doc={daysFor(s.docVersion)} data-index={s.indexVersion === null ? 'missing' : daysFor(s.indexVersion)}>
        <p>{text('break.docDays', { days: daysFor(s.docVersion) })}</p>
        <p className={s.indexVersion !== s.docVersion ? 'is-bad' : undefined}>{indexLabel}</p>
      </div>
      {lastAnswer && (
        <blockquote className="model-answer" data-testid="rag-answer" data-outcome={lastOutcome}>
          {lastAnswer.days == null
            ? text('break.answer.none')
            : lastAnswer.source
              ? text('break.answer.cited', { days: lastAnswer.days, source: lastAnswer.source })
              : text('break.answer.guess', { days: lastAnswer.days })}
        </blockquote>
      )}
      <p className={`status-line status-line--${STATUS_TONE[lastOutcome ?? 'ready']}`} role="status" data-testid="rag-break-status" data-status={lastOutcome ?? 'ready'}>
        {text(`break.status.${lastOutcome ?? 'ready'}`, { days: daysFor(s.docVersion) })}
      </p>
      <EventLog
        heading={text('break.logHeading')}
        empty={text('break.logEmpty')}
        testId="rag-log"
        items={s.events.map((e) => ({ key: String(e.n), type: e.type, tone: TONES[e.type], text: text(`break.event.${e.type}`, { n: e.n }) }))}
      />
    </div>
  );
}
