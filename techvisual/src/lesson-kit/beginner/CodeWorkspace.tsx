import { useId, useState } from 'react';
import { useDraftState } from '../../lib/useLessonDraft';
import { meetsCodeGoal } from './codeExercise';
import { MAX_SOURCE, tracePython, type TraceFrame } from './pythonTrace';
import type { CodeGuide, Stage } from './types';

export type Evidence = 'see' | 'interact' | 'understand' | 'practise' | 'break' | 'fix';

// Save just the visible frame. Restoring text must not run a learner's program.
type DisplayFrame = Pick<TraceFrame, 'line' | 'memory' | 'output' | 'caption' | 'changed'> & {
  shown: number;
  complete: boolean;
  showHint: boolean;
};
type Editor = { source: string; loadedFault: boolean; frame: DisplayFrame | null };

function isFrame(value: unknown): value is DisplayFrame {
  if (!value || typeof value !== 'object') return false;
  const f = value as Partial<DisplayFrame>;
  return typeof f.shown === 'number' && Number.isInteger(f.shown) && f.shown >= 1 && f.shown <= 160
    && typeof f.line === 'number' && Number.isInteger(f.line) && f.line >= 1 && f.line <= 32
    && typeof f.complete === 'boolean' && typeof f.showHint === 'boolean'
    && typeof f.caption === 'string' && (f.changed === undefined || typeof f.changed === 'string')
    && Array.isArray(f.memory) && f.memory.length <= 32
    && f.memory.every(pair => Array.isArray(pair) && pair.length === 2 && typeof pair[0] === 'string'
      && (typeof pair[1] === 'string' || Number.isSafeInteger(pair[1])))
    && Array.isArray(f.output) && f.output.length <= 160 && f.output.every(item => typeof item === 'string');
}

function readEditor(value: unknown): Editor | undefined {
  if (!value || typeof value !== 'object') return;
  const { source, loadedFault, frame } = value as Partial<Editor>;
  if (typeof source !== 'string' || source.length > MAX_SOURCE || typeof loadedFault !== 'boolean') return;
  return { source, loadedFault, frame: isFrame(frame) ? frame : null };
}

export function CodeWorkspace({ guide, stage, onEvidence, onChange }: { guide: CodeGuide; stage: Stage; onEvidence: (event: Evidence) => void; onChange: () => void }) {
  const draftHint = useId();
  const [editor, setEditor] = useDraftState<Editor>('editor', { source: guide.starter, frame: null, loadedFault: false }, readEditor);
  const { loadedFault, frame } = editor;
  // Replaying the demonstration must work even if the editable exercise
  // contains an unfinished line. Keep those edits for the learner's return.
  const demo = stage === 'See' || stage === 'Interact';
  const source = demo ? guide.starter : editor.source;
  const shown = frame?.shown ?? 0;
  const [previousStage, setPreviousStage] = useState(stage);
  if (stage !== previousStage) {
    setPreviousStage(stage);
    const leavingDemo = previousStage === 'See' || previousStage === 'Interact';
    if (frame && (demo || leavingDemo || stage === 'Practise' || stage === 'Fix')) setEditor({ ...editor, frame: null });
  }
  const exercise = stage === 'Practise' || stage === 'Fix';
  const hint = guide.task === 'tickets'
    ? 'Set the starting number of tickets, add one to that variable and print the updated variable.'
    : 'Start at zero, add two to the total inside each trip and print the total once after the loop.';
  const lines = source.split('\n');

  function replace(next: string, fault = loadedFault) {
    onChange();
    setEditor({ source: next, loadedFault: fault, frame: null });
  }

  function run(action: 'next' | 'all' | 'back') {
    if (action === 'back' && shown <= 1) {
      setEditor({ ...editor, frame: null });
      return;
    }
    // Recompute the bounded trace only on deliberate playback. Never grade saved output.
    const trace = tracePython(source);
    const end = Math.max(1, trace.frames.length);
    const next = action === 'all' ? end : Math.min(end, shown + (action === 'back' ? -1 : 1));
    const current = trace.frames[next - 1];
    const complete = next === end;
    const error = complete && trace.error;
    const reachedGoal = exercise && meetsCodeGoal(guide, stage, trace);
    setEditor({ ...editor, frame: {
      shown: next, complete, showHint: complete && !error && !reachedGoal,
      line: error ? error.line : current!.line,
      caption: error ? `Line ${error.line}: ${error.message}` : current!.caption,
      memory: current?.memory ?? [], output: current?.output ?? [], changed: current?.changed,
    } });
    if (action === 'back') return;
    if (stage === 'See') onEvidence('see');
    if (!complete) return;
    if (stage === 'Interact' && !trace.error) onEvidence('interact');
    if (stage === 'Practise' && reachedGoal) onEvidence('practise');
    if (stage === 'Break' && loadedFault && trace.error) onEvidence('break');
    if (stage === 'Fix' && loadedFault && reachedGoal) onEvidence('fix');
  }

  return (
    <div className="code-studio" data-testid="python-workspace">
      {stage === 'See' && <p>Each numbered line is part of the program. <code>print</code> shows a value on the screen. Nothing is sent to a printer.</p>}
      <div className="workshop-actions">
        <button className="btn btn--primary" type="button" onClick={() => run('next')} disabled={shown > 0 && (frame?.complete || stage === 'See')}>Run next line</button>
        {stage !== 'See' && <button className="btn" type="button" onClick={() => run('all')}>Run to the end</button>}
        <button className="btn" type="button" onClick={() => run('back')} disabled={shown === 0}>Previous line</button>
        <button className="btn" type="button" onClick={() => setEditor({ ...editor, frame: null })}>Rewind</button>
        {stage === 'Break' && <button className="btn" type="button" onClick={() => replace(guide.broken, true)}>Load broken code</button>}
      </div>
      <div className="code-studio__grid">
        <div className="code-studio__listing">
          <p className="code-studio__label">Line-by-line view</p>
          <ol aria-label="Code with the active line marked" data-testid="trace-lines">
            {lines.map((text, i) => (
              <li key={i} data-active={frame?.line === i + 1}>
                <span className="visually-hidden">{frame?.line === i + 1 ? 'Current line: ' : ''}</span>
                <code>{text || ' '}</code>
              </li>
            ))}
          </ol>
        </div>
        <div className="code-studio__state">
          <div className="code-studio__memory" data-testid="trace-memory">
            <p className="code-studio__label">Memory · named values</p>
            {frame?.memory.length ? <dl>{frame.memory.map(([name, value]) => (
              <div key={`${name}:${name === frame.changed ? shown : ''}`} data-changed={name === frame.changed}>
                <dt>{name}</dt><dd>{JSON.stringify(value)}</dd>
              </div>
            ))}</dl> : <p className="small muted">Run a line to store a value.</p>}
          </div>
          <div className="code-studio__output">
            <p className="code-studio__label">Screen output</p>
            <pre data-testid="trace-output" aria-label="Program output">{frame?.output.length ? frame.output.join('\n') : 'Waiting for print'}</pre>
          </div>
        </div>
      </div>
      <p className="workshop-feedback" role="status" data-testid="trace-caption">
        {frame?.caption ?? 'Ready to run the first line.'}
        {exercise && frame?.showHint && ` ${hint}`}
      </p>
      {(stage === 'Practise' || stage === 'Break' || stage === 'Fix') && (
        <>
        <label className="code-studio__editor">
          Edit Python code
          <textarea aria-describedby={draftHint} value={source} onChange={(e) => replace(e.target.value)} rows={5} maxLength={MAX_SOURCE} spellCheck={false} autoCapitalize="off" autoComplete="off" />
        </label>
        <p className="small muted" id={draftHint}>Drafts stay in this browser. Use sample data only.</p>
        </>
      )}
      <details className="workshop-terms small">
        <summary>What Python can I run here?</summary>
        <p>This practice tool runs in your browser without installing anything. It supports whole numbers, text, variables, addition, <code>print</code> and simple loops with <code>range</code>. It cannot run loops inside other loops or full Python programs.</p>
      </details>
    </div>
  );
}
