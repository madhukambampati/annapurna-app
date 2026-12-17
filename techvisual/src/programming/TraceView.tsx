import type { Trace } from './types';

export function TraceView({ trace, frame, predicting, local = false }: {
  trace: Trace; frame: number; predicting: boolean; local?: boolean;
}) {
  const current = trace.frames[frame];
  const before = trace.frames[frame - 1];
  const entries = Object.entries(current?.vars ?? {});
  return <div className="coding-trace">
    <div className="coding-listing">
      <div className="coding-bar"><span>Code</span><span>{local ? 'Practice interpreter' : 'Browser simulation'}</span></div>
      <ol aria-label="Program listing">
        {trace.lines.map((text, i) => <li key={i}
          aria-current={current?.line === i + 1 ? 'step' : undefined}>
          <span aria-hidden="true">{i + 1}</span><code>{text || ' '}</code>
        </li>)}
      </ol>
    </div>
    {!predicting && <>
      <div className="coding-state">
        <div className="coding-bar">{entries.length === 1 && entries[0]?.[0] === 'State' ? 'Reading the program' : 'Values in memory'}</div>
        {entries.length > 0 ? <dl>{entries.map(([name, v]) =>
          <div key={name} data-changed={before?.vars[name] !== v}>
            <dt>{name}</dt><dd>{String(v)}</dd>
          </div>)}</dl> : <p>No named values yet</p>}
        <div className="coding-bar">{current?.error ? 'Error' : 'Output'}</div>
        <pre data-testid="code-output">{current?.error || current?.output || 'Nothing printed yet'}</pre>
      </div>
      <p className="coding-caption" aria-live="polite" aria-atomic="true">
        {current ? <><strong>Step {frame + 1} of {trace.frames.length} · Line {current.line}</strong> {current.note}</> : 'Ready. Use Next line to begin or Play to follow automatically.'}
      </p>
    </>}
  </div>;
}
