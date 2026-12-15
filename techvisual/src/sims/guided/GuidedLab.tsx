import { useState } from 'react';
import { AnswerCheck } from '../../lesson-kit/beginner/AnswerCheck';
import { concepts } from './concepts';
import type { Lab } from '../../data/labs';
import { completeLabTask } from '../../platform/progress/model';
import { useProgress, useProgressUpdate } from '../../platform/progress/store';
import { LabTasks } from '../shared/TerminalLab';
import { LabResetControls } from '../shared/LabResetControls';
import { Checkout, Dashboard, Sales, Service, type ExerciseProps } from './Exercises';
import { useVisualRun } from './useVisualRun';
import { RunVisual } from './RunVisual';
import { experiments, type Trial } from './experiments';
import '../../styles/guided-lab.css';

type Run = { number: number; trial: Trial; inputs: number[] };

function Experiment({ lab, pass }: ExerciseProps & { lab: Lab }) {
  const model = experiments[lab.id]!;
  const [inputs, set] = useState(model.controls.map(() => 0));
  const [[latest, previous], report] = useState<[Run?, Run?]>([]);
  const [compare, showPrevious] = useState(false);
  const { visual, pending, start } = useVisualRun<Run>(completed => {
    report([completed, latest]);
    completed.trial.checks.forEach(pass);
  });
  const current = pending ?? (compare ? previous : latest);
  const changed = current?.inputs.some((value, i) => value !== inputs[i]);
  const run = () => {
    const next = model.run(inputs[0]!, inputs[1] ?? 0, inputs[2] ?? 0, latest?.trial.memory ?? 0);
    start({ number: (latest?.number ?? 0) + 1, inputs, trial: next });
    showPrevious(false);
  };
  return <>
    <p>Predict what will happen. Run the starting example, then change one setting and compare the evidence.</p>
    <div className="bench-controls">{model.controls.map(([label,...values],i) =>
      <label key={label}>{label}
        <select disabled={!!pending} value={inputs[i]} onChange={e => {
          set(inputs.map((v,j) => i === j ? Number(e.target.value) : v));
        }}>{values.map((value,n) => <option key={value} value={n}>{value}</option>)}</select>
        {lab.id === 'blameless-review' && i === 2 && inputs[i] === 1 &&
          <small>The release team will require a health check and test a failure on Friday.</small>}
      </label>)}</div>
    <div className="bench-actions">
      <button className="btn btn--primary" onClick={run} disabled={!!pending}>
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 2 14 8 4 14Z" fill="currentColor"/></svg>
        Run example
      </button>
      {previous && latest && <button className="btn" disabled={!!pending} onClick={() => showPrevious(!compare)}>
        {compare ? 'Return to run ' + latest.number : 'Compare with run ' + previous.number}
      </button>}
    </div>
    <div role="status" aria-atomic="true">
      {current && <div className="bench-results" ref={visual}>
        <strong>Run {current.number}{changed && ' · previous settings'}</strong>
        <p className="bench-settings">{current.inputs.map((v, i) => model.controls[i]![v + 1]).join(' · ')}</p>
        <RunVisual key={current.number} view={current.trial.visual} />
        {pending ? <p>Running example…</p> : <>
          <ul>{current.trial.evidence.map(line => <li key={line}>{line}</li>)}</ul>
          <p className="bench-verdict">{current.trial.checks.length ? 'Verified this run · ' + current.trial.checks.map(n => lab.tasks[n-1]!.title).join(' · ') : 'No matching check yet. Compare the evidence with the task below.'}</p>
        </>}
      </div>}
    </div>
  </>;
}

export default function GuidedLab({ lab }: { lab: Lab }) {
  const [generation, reset] = useState(0);
  const update = useProgressUpdate();
  const done = useProgress().labs[lab.id]?.tasks ?? [];
  const pass = (n: number) => update(p => completeLabTask(p, lab.id, lab.tasks[n-1]!.id, lab.tasks.map(t => t.id), new Date()));
  const activity = lab.id === 'rest-orders' ? <Service pass={pass} />
    : lab.id === 'responsive-checkout' ? <Checkout pass={pass} />
    : lab.id === 'sales-analysis' ? <Sales pass={pass} />
    : lab.id === 'request-dashboard' ? <Dashboard pass={pass} />
    : <Experiment lab={lab} pass={pass} />;
  return <div className="guided-lab">
    <section className="bench" aria-label="Practice workspace">
      <div className="bench-head">
        <h2>Try it yourself</h2>
        <div className="bench-progress" aria-hidden="true">
          {lab.tasks.map(t => <span key={t.id} data-pass={done.includes(t.id)}/>)}
        </div>
      </div>
      <div key={generation}>
        {activity}
        <details className="bench-concept" open={done.length === lab.tasks.length}>
          <summary>Check your understanding</summary>
          <AnswerCheck question={concepts[lab.id]!} reveal />
        </details>
      </div>
      <p role="status">{done.length} of {lab.tasks.length} checks complete. {lab.tasks.find(t => !done.includes(t.id))?.detail ?? 'Try explaining which change made the difference.'}</p>
      <LabResetControls labId={lab.id} label="Reset example" onReset={() => reset(generation + 1)} hasProgress={done.length > 0} />
    </section>
    <section aria-label="Task guide">
      <LabTasks lab={lab} done={done} />
      <p>Read more · <a href={lab.guide!.source} target="_blank" rel="noopener noreferrer">{lab.guide!.reference}</a></p>
    </section>
  </div>;
}
