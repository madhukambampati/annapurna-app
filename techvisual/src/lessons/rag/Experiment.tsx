import { sliderValue } from '../../lesson-kit/text';
import { choice, integer, useSimState } from '../../lesson-kit/simDraft';
import { RadioGroup, Slider } from '../../lesson-kit/controls';
import type { PanelProps } from '../../lesson-kit/StandardLesson';
import { QUESTIONS, retrieve } from './sim';

const MAX_K = 5;

export function Experiment({ text, onInteract }: PanelProps) {
  const [qid, setQid] = useSimState('qid', QUESTIONS[0]!.id, choice(...QUESTIONS.map((q) => q.id)));
  const [k, setK] = useSimState('k', 3, integer(1, MAX_K));
  const q = QUESTIONS.find((x) => x.id === qid)!;
  const r = retrieve(q, k);
  const retrievedIds = new Set(r.retrieved.map((x) => x.chunk.id));
  const change = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    onInteract();
  };

  return (
    <div className="experiment">
      <div className="experiment__controls">
        <RadioGroup
          legend={text('exp.question')}
          name="rag-q"
          value={qid}
          options={QUESTIONS.map((x) => ({ value: x.id, label: x.text }))}
          onChange={change(setQid)}
        />
        <Slider label={text('exp.k')} value={k} valueText={sliderValue(text, k, 'exp.k.unit')} min={1} max={MAX_K} onChange={change(setK)} testId="rag-k" />
      </div>
      <div className="experiment__results">
        <p className="synthetic-note" data-testid="rag-synthetic">{text('exp.synthetic')}</p>
        <h3>{text('exp.rankHeading')}</h3>
        <ol className="rank-list" data-testid="rag-ranking">
          {r.ranked.map((x) => {
            const inTop = retrievedIds.has(x.chunk.id);
            const needed = q.needs.includes(x.chunk.id);
            return (
              <li
                key={x.chunk.id}
                data-chunk={x.chunk.id}
                data-retrieved={inTop}
                data-needed={needed}
                className={`${inTop ? 'is-retrieved' : ''}${needed ? ' is-needed' : ''}`.trim() || undefined}
              >
                <span className="rank-list__score">{x.score.toFixed(2)}</span>
                <span className="rank-list__text">{x.chunk.text}</span>
                <span className="rank-list__tags">
                  {inTop && <span className="pill pill--info">{text('exp.retrieved')}</span>}
                  {needed && <span className="pill pill--ok">{text('exp.hasAnswer')}</span>}
                </span>
              </li>
            );
          })}
        </ol>
        <p
          className={`status-line status-line--${r.status === 'grounded' ? (r.irrelevant >= 3 ? 'busy' : 'ok') : 'overloaded'}`}
          role="status"
          data-testid="rag-status"
          data-status={r.status}
          data-irrelevant={r.irrelevant}
        >
          {text(`exp.status.${r.status}`, { k, irrelevant: r.irrelevant })}
          {r.status === 'grounded' && r.irrelevant >= 3 ? ` ${text('exp.noise', { irrelevant: r.irrelevant })}` : ''}
        </p>
      </div>
    </div>
  );
}
