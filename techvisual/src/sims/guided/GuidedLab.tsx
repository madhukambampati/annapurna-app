import { useState } from 'react';
import { AnswerCheck } from '../../lesson-kit/beginner/AnswerCheck';
import { concepts } from './concepts';
import type { Lab } from '../../data/labs';
import { completeLabTask } from '../../platform/progress/model';
import { useProgress, useProgressUpdate } from '../../platform/progress/store';
import { LabTasks } from '../shared/TerminalLab';
import { LabResetControls } from '../shared/LabResetControls';
import { Checkout, Dashboard, Sales, Service, type ExerciseProps } from './Exercises';
import { RunVisual } from './RunVisual';
import { experiments, type Trial } from './experiments';
import '../../styles/guided-lab.css';

function Experiment({ lab, pass }: ExerciseProps & { lab: Lab }) {
  const model = experiments[lab.id]!;
  const [inputs, set] = useState(model.controls.map(() => 0));
  const [result, report] = useState<Trial>();
  const [changed, mark] = useState(false);
  const [runs, count] = useState(0);
  const run = () => {
    const next = model.run(inputs[0]!, inputs[1] ?? 0, inputs[2] ?? 0, result?.memory ?? 0);
    report(next);
    count(runs + 1);
    mark(false);
    next.checks.forEach(pass);
  };
  return <>
    <p>Predict what will happen. Run the starting example, then change one setting and compare the evidence.</p>
    <div className="bench-controls">{model.controls.map(([label,...values],i) =>
      <label key={label}>{label}
        <select value={inputs[i]} onChange={e => {
          set(inputs.map((v,j) => i === j ? Number(e.target.value) : v));
          mark(true);
        }}>{values.map((value,n) => <option key={value} value={n}>{value}</option>)}</select>
        {lab.id === 'blameless-review' && i === 2 && inputs[i] === 1 &&
          <small>The release team will require a health check and test a failure on Friday.</small>}
      </label>)}</div>
    <button className="btn btn--primary" onClick={run}>Run example</button>
    <div role="status">
      {result && <div className="bench-results">
        <strong>Run {runs}{changed && ' · previous settings'}</strong>
        {result.visual && <RunVisual view={result.visual} />}
        <ul>{result.evidence.map(line => <li key={line}>{line}</li>)}</ul>
        <p>{result.checks.length ? 'Verified this run · ' + result.checks.map(n => lab.tasks[n-1]!.title).join(' · ') : 'No matching check yet. Compare the evidence with the task below.'}</p>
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
      <h2>Try it yourself</h2>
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
