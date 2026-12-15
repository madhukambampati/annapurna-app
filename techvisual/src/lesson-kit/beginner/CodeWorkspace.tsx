import { useState } from 'react';
import { meetsCodeGoal } from './codeExercise';
import { MAX_SOURCE, tracePython, type Trace } from './pythonTrace';
import type { CodeGuide, Stage } from './types';

export type Evidence = 'see' | 'interact' | 'understand' | 'practise' | 'break' | 'fix';

export function CodeWorkspace({ guide, stage, onEvidence, onChange }: { guide: CodeGuide; stage: Stage; onEvidence: (event: Evidence) => void; onChange: () => void }) {
  const [source, setSource] = useState(guide.starter);
  const [trace, setTrace] = useState<Trace>(() => tracePython(guide.starter));
  const [shown, setShown] = useState(0);
  const [loadedFault, setLoadedFault] = useState(false);
  const [previousStage, setPreviousStage] = useState(stage);
  if (stage !== previousStage) {
    setPreviousStage(stage);
    if (stage === 'Interact' || stage === 'Practise' || stage === 'Fix') setShown(0);
  }
  const frame = trace.frames[shown - 1];
  const complete = shown >= trace.frames.length;
  const error = complete && shown > 0 ? trace.error : undefined;
  const exercise = stage === 'Practise' || stage === 'Fix';
  const reachedGoal = exercise && meetsCodeGoal(guide, stage, trace);
  const hint = guide.task === 'tickets'
    ? 'Set the starting number of tickets, add one to that variable and print the updated variable.'
    : 'Start at zero, add two to the total inside each trip and print the total once after the loop.';
  const lines = source.split('\n');

  function replace(next: string) {
    onChange();
    setSource(next);
    setTrace(tracePython(next));
    setShown(0);
  }

  function run(all: boolean) {
    const end = Math.max(1, trace.frames.length);
    const next = all ? end : Math.min(end, shown + 1);
    setShown(next);
    if (stage === 'See' && next >= 1) onEvidence('see');
    if (next < end) return;
    if (stage === 'Interact' && !trace.error) onEvidence('interact');
    if (stage === 'Practise' && reachedGoal) onEvidence('practise');
    if (stage === 'Break' && loadedFault && trace.error) onEvidence('break');
    if (stage === 'Fix' && loadedFault && reachedGoal) onEvidence('fix');
  }

  return (
    <div className="code-studio" data-testid="python-workspace">
      {stage === 'See' && <p>Each numbered line is part of the program. <code>print</code> shows a value on the screen. Nothing is sent to a printer.</p>}
      <div className="workshop-actions">
        <button className="btn btn--primary" type="button" onClick={() => run(false)} disabled={shown > 0 && (complete || stage === 'See')}>Run next line</button>
        {stage !== 'See' && <button className="btn" type="button" onClick={() => run(true)}>Run to the end</button>}
        <button className="btn" type="button" onClick={() => setShown(Math.max(0, shown - 1))} disabled={shown === 0}>Previous line</button>
        <button className="btn" type="button" onClick={() => setShown(0)}>Rewind</button>
        {stage === 'Break' && <button className="btn" type="button" onClick={() => { setLoadedFault(true); replace(guide.broken); }}>Load broken code</button>}
      </div>
      <div className="code-studio__grid">
        <div className="code-studio__listing">
          <p className="code-studio__label">Line-by-line view</p>
          <ol aria-label="Code with the active line marked" data-testid="trace-lines">
            {lines.map((text, i) => (
              <li key={i} data-active={(error?.line ?? frame?.line) === i + 1}>
                <span className="visually-hidden">{(error?.line ?? frame?.line) === i + 1 ? 'Current line: ' : ''}</span>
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
        {error ? `Line ${error.line}: ${error.message}` : frame?.caption ?? 'Ready to run the first line.'}
        {exercise && shown > 0 && complete && !error && !reachedGoal && ` ${hint}`}
      </p>
      {(stage === 'Practise' || stage === 'Break' || stage === 'Fix') && (
        <label className="code-studio__editor">
          Edit Python code
          <textarea value={source} onChange={(e) => replace(e.target.value)} rows={5} maxLength={MAX_SOURCE} spellCheck={false} autoCapitalize="off" autoComplete="off" />
        </label>
      )}
      <details className="workshop-terms small">
        <summary>What Python can I run here?</summary>
        <p>This practice tool runs in your browser without installing anything. It supports whole numbers, text, variables, addition, <code>print</code> and simple loops with <code>range</code>. It cannot run loops inside other loops or full Python programs.</p>
      </details>
    </div>
  );
}
