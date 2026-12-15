import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { historyStep, MAX_LINE_LENGTH, type TerminalState } from '../platform/terminal/terminal';

/**
 * Simulated terminal. It shows the session and sends each submitted line to
 * the parent, which runs it against a simulation. Nothing runs on a real machine.
 */
export function Terminal({
  state, onRun, prompt = '$', label, suggestions = [],
}: {
  state: TerminalState;
  onRun: (line: string) => void;
  prompt?: string;
  label: string;
  /** Commands offered as one-tap inserts (useful on phones). */
  suggestions?: readonly string[];
}) {
  const [value, setValue] = useState('');
  const [index, setIndex] = useState<number | null>(null);
  const outRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  useEffect(() => {
    const el = outRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [state.lines]);

  const submit = () => {
    if (!value.trim()) return;
    onRun(value);
    setValue('');
    setIndex(null);
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const r = historyStep(state.history, index, e.key === 'ArrowUp' ? 'up' : 'down');
      setIndex(r.index);
      setValue(r.value);
    }
  };

  return (
    <div className="terminal" data-testid="terminal">
      {/* The output scrolls; keyboard users need to focus it to scroll (WCAG 2.1.1). */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <div className="terminal__out" ref={outRef} role="log" aria-label={`${label}: output`} tabIndex={0} data-testid="terminal-output">
        {state.lines.map((l, i) => (
          <div key={i} className={`terminal__line terminal__line--${l.kind}`}>
            {l.text || ' '}
          </div>
        ))}
      </div>
      <form
        className="terminal__form"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <label htmlFor={inputId} className="visually-hidden">
          {label}: command
        </label>
        <span className="terminal__prompt" aria-hidden="true">
          {prompt}
        </span>
        <input
          id={inputId}
          ref={inputRef}
          className="terminal__input"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKey}
          maxLength={MAX_LINE_LENGTH}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="send"
          data-testid="terminal-input"
        />
        <button type="submit" className="btn btn--small" data-testid="terminal-run">
          Run
        </button>
      </form>
      {suggestions.length > 0 && (
        <div className="terminal__suggest">
          <span className="muted">Insert:</span>
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              className="chip-btn"
              onClick={() => {
                setValue(s);
                inputRef.current?.focus();
              }}
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
