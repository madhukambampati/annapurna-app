import { integer, useSimState } from '../../lesson-kit/simDraft';
import { ActionButton, Slider } from '../../lesson-kit/controls';
import type { PanelProps } from '../../lesson-kit/StandardLesson';
import { CANDIDATES, MAX_TEMPERATURE, PROMPT, probabilities, sampleReplies, temperatureStatus } from './sim';

const pct = (p: number) => `${(p * 100).toFixed(1)}%`;
const TONE = { greedy: 'ok', focused: 'ok', creative: 'busy', chaotic: 'overloaded' } as const;

export function Experiment({ text, onInteract }: PanelProps) {
  // Slider works in tenths so the range input stays an integer.
  const [tenths, setTenths] = useSimState('tenths', 7, integer(0, MAX_TEMPERATURE * 10));
  const [seed, setSeed] = useSimState('seed', 1, integer(1));
  const temperature = tenths / 10;
  const probs = probabilities(temperature);
  const replies = sampleReplies(temperature, seed);
  const distinct = new Set(replies).size;
  const status = temperatureStatus(temperature);

  return (
    <div className="experiment">
      <div className="experiment__controls">
        <Slider
          label={text('exp.temperature')}
          value={tenths}
          min={0}
          max={MAX_TEMPERATURE * 10}
          valueText={text('exp.temperature.unit', { value: temperature.toFixed(1) })}
          minLabel="0.0"
          maxLabel={MAX_TEMPERATURE.toFixed(1)}
          onChange={(v) => {
            setTenths(v);
            onInteract();
          }}
          testId="llm-temperature"
        />
        <ActionButton
          label={text('exp.again')}
          onClick={() => {
            setSeed((s) => s + 1);
            onInteract();
          }}
          testId="llm-again"
        />
      </div>
      <div className="experiment__results">
        <h3>{text('exp.oddsHeading', { prompt: PROMPT })}</h3>
        <ol className="prob-bars" data-testid="llm-probs">
          {CANDIDATES.map((c, i) => (
            <li key={c.token} data-token={c.token} data-prob={probs[i]!.toFixed(3)}>
              <span className="prob-bars__token">{c.token}</span>
              <span className="prob-bars__track" aria-hidden="true">
                <span className="prob-bars__fill" style={{ width: `${probs[i]! * 100}%` }} />
              </span>
              <span className="prob-bars__value">{pct(probs[i]!)}</span>
            </li>
          ))}
        </ol>
        <h3>{text('exp.repliesHeading', { count: replies.length })}</h3>
        <ul className="token-chips" data-testid="llm-replies" data-distinct={distinct}>
          {replies.map((r, i) => (
            <li key={i}>
              {PROMPT} <strong>{r}</strong>
            </li>
          ))}
        </ul>
        <p className={`status-line status-line--${TONE[status]}`} role="status" data-testid="llm-status" data-status={status}>
          {text(`exp.status.${status}`, { distinct, top: pct(probs[0]!) })}
        </p>
      </div>
    </div>
  );
}
