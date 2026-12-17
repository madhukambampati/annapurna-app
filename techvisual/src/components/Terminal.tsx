import { useEffect, useId, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';
import { commandError, completion, editAtCursor } from '../platform/terminal/editor';
import { historyStep, MAX_LINE_LENGTH, type TerminalLine, type TerminalState } from '../platform/terminal/terminal';

type Field = HTMLInputElement | HTMLTextAreaElement;

/** Commands are passed only to the local simulation on explicit submission. */
export function Terminal({
  state, onRun, prompt = '$', label, suggestions = [], completions = suggestions, practice = false, readOnly = false, prefill,
}: {
  state: TerminalState;
  onRun: (line: string) => void;
  practice?: boolean;
  readOnly?: boolean;
  prompt?: string;
  label: string;
  suggestions?: readonly string[];
  /** Tab can complete syntax in practice without showing example chips or exercise answers. */
  completions?: readonly string[];
  /** A fresh object represents one explicit starter click, even for the same command. */
  prefill?: { line: string };
}) {
  const [value, setValue] = useState(prefill?.line ?? '');
  const [index, setIndex] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [emptyAttempts, setEmptyAttempts] = useState(0);
  const [blocked, setBlocked] = useState(false);
  const [columns, setColumns] = useState(false);
  const [clearedThrough, setClearedThrough] = useState<TerminalLine>();
  const [lastPrefill, setLastPrefill] = useState(prefill);
  const outRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const tabUsed = useRef(false);
  const inputId = useId();
  const testId = practice ? 'practice-terminal' : 'terminal';
  const lines = clearedThrough ? state.lines.slice(state.lines.indexOf(clearedThrough) + 1) : state.lines;
  const infoId = inputId + '-feedback';

  function edit(next: string, notice = '', historyIndex: number | null = null) {
    setValue(next);
    setIndex(historyIndex);
    setMessage(notice);
    setBlocked(false);
  }

  if (lastPrefill !== prefill) {
    setLastPrefill(prefill);
    if (prefill) edit(prefill.line, 'Command inserted. Review it and press Enter or Run.');
  }
  useEffect(() => {
    if (prefill) inputRef.current?.focus();
  }, [prefill]);

  useEffect(() => {
    const el = outRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [state.lines]);

  function reject(message: string) {
    setMessage(message);
    // Do not run an old draft when the user tries to submit a rejected paste.
    setBlocked(true);
  }

  function change(text: string) {
    tabUsed.current = false;
    const error = commandError(text);
    if (error) return reject(error);
    edit(text, text.length === MAX_LINE_LENGTH ? `Limit reached. This command contains ${MAX_LINE_LENGTH} characters.` : '');
  }

  // Intercept before a single-line HTML input silently joins pasted lines or truncates a command.
  function paste(e: ClipboardEvent<Field>) {
    const { selectionStart, selectionEnd } = e.currentTarget;
    const text = e.clipboardData.getData('text/plain');
    const error = commandError(value.slice(0, selectionStart ?? 0) + text + value.slice(selectionEnd ?? 0));
    if (error) {
      e.preventDefault();
      reject('Paste cancelled. ' + error);
    }
  }

  const submit = () => {
    if (!value.trim()) {
      // Replace the live region's contents even if the same notice was already visible.
      setEmptyAttempts(n => n + 1);
      edit('', 'Type a command before pressing Enter or Run.');
      return;
    }
    if (blocked) return;
    onRun(value);
    edit('');
  };

  function onKey(e: KeyboardEvent<Field>) {
    if (e.nativeEvent.isComposing || e.altKey || e.metaKey) return;
    const field = e.currentTarget;
    const start = field.selectionStart ?? 0;
    const end = field.selectionEnd ?? 0;
    if (e.key === 'Tab') {
      if (e.shiftKey || e.ctrlKey || tabUsed.current || start !== value.length) return;
      const match = completion(value, completions);
      if (!match) return;
      e.preventDefault();
      tabUsed.current = true; // A second Tab always moves focus out of the editor.
      const tip = match.matches.length > 1
        ? 'Keep typing to narrow the choices. ' + match.matches.join(' · ')
        : 'Check the command and add any missing details before pressing Enter.';
      edit(match.value, tip);
      return;
    }
    tabUsed.current = false;
    if (e.ctrlKey && !e.shiftKey) {
      const key = e.key.toLowerCase();
      if (key === 'a' || key === 'e') {
        e.preventDefault();
        const cursor = key === 'a' ? 0 : value.length;
        field.setSelectionRange(cursor, cursor);
      } else if (key === 'l') {
        e.preventDefault();
        // Clear only the visible log. Keep history, current input and practice attempts intact.
        setClearedThrough(state.lines.at(-1));
      } else if (key === 'c' && start === end) {
        e.preventDefault();
        edit('', 'Draft cancelled.');
      } else if (key === 'u' || key === 'k' || key === 'w') {
        e.preventDefault();
        const next = editAtCursor(value, start, end, key);
        edit(next.value);
        field.value = next.value;
        field.setSelectionRange(next.cursor, next.cursor);
      }
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      submit();
      return;
    }
    if (practice && value && index === null) return;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const r = historyStep(state.history, index, e.key === 'ArrowUp' ? 'up' : 'down');
      edit(r.value, '', r.index);
    }
  }

  const fieldProps = {
    id: inputId, className: 'terminal__input', value, onKeyDown: onKey, onPaste: paste,
    autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false, enterKeyHint: 'send',
    'aria-invalid': blocked, 'aria-describedby': practice ? 'practice-goal ' + infoId : infoId,
    'data-testid': testId + '-input',
  } as const;

  return (
    <div className="terminal" data-testid={testId}>
      {/* The output scrolls; keyboard users need to focus it to scroll (WCAG 2.1.1). */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <div className="terminal__out" data-columns={columns} ref={outRef} role="log" aria-label={`${label}: output`} tabIndex={practice && !lines.length ? -1 : 0} data-testid={testId + '-output'}>
        {lines.map((l, i) => (
          <div key={i} className={`terminal__line terminal__line--${l.kind}`}>
            {l.text || ' '}
          </div>
        ))}
      </div>
      {!readOnly && <form
        className="terminal__form"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        {practice ? <div className="terminal__caption">
          <label htmlFor={inputId}>Type your command</label>
          {!!state.history.length && <button type="button" className="terminal__recall"
            disabled={!!value} onClick={() => {
              edit(state.history.at(-1)!);
              editorRef.current?.focus();
            }}>Edit last command</button>}
        </div> : <label htmlFor={inputId} className="visually-hidden">{label}: command</label>}
        <span className="terminal__prompt" aria-hidden="true">
          {prompt}
        </span>
        {practice
          ? <textarea {...fieldProps} rows={2} ref={editorRef} onChange={e => change(e.target.value)} />
          : <input {...fieldProps} ref={inputRef} onChange={e => change(e.target.value)} />}
        <button type="submit" className="btn btn--small" data-testid={testId + '-run'}>
          Run
        </button>
      </form>}
      {!readOnly && <div id={infoId} className="terminal__feedback" role="status" aria-atomic="true" data-testid={testId + '-feedback'}>
        {message && <span key={emptyAttempts}>{message}</span>}
      </div>}
      {suggestions.length > 0 && (
        <div className="terminal__suggest">
          <span className="muted">Insert:</span>
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              className="chip-btn"
              onClick={() => {
                edit(s);
                inputRef.current?.focus();
              }}
            >
              {s}
            </button>
          ))}
        </div>
      )}
      {!readOnly && <div className="terminal__tools">
        {!practice && <label><input type="checkbox" checked={!columns} onChange={e => setColumns(!e.target.checked)} />Wrap output</label>}
        <details>
          <summary>Keyboard shortcuts</summary>
          <p>Use ↑ and ↓ for history. {completions.length > 0 && 'Tab completes a suggestion. Press Tab again to leave the field. '}
            Ctrl+A moves to the start of the line and Ctrl+E to the end.
            Ctrl+U deletes to the start, Ctrl+K to the end and Ctrl+W the previous word. Ctrl+C cancels a draft when no text is selected.
            Ctrl+L clears the display. Some browsers reserve shortcuts.</p>
        </details>
      </div>}
    </div>
  );
}
