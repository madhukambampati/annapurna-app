import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { RangeEndpoints } from '../components/RangeEndpoints';
import { markChecklistItem } from '../platform/progress/model';
import { useProgress, useProgressUpdate } from '../platform/progress/store';
import { checkpoint, courseStatus, listFor, STAGES } from './catalogue';
import type { Exercise, LanguageCourse, Trace } from './types';

type StudioProps = { course: LanguageCourse; index: number; onOpen: (index: number) => void };

export function Studio({ course, index, onOpen }: StudioProps) {
  const list = listFor(course.id);
  const saved = useProgress().checklists[list] ?? [];
  const status = courseStatus(saved);
  const first = STAGES.findIndex((_, i) => !saved.includes(checkpoint(index, i)));
  const [stage, setStage] = useState(Math.max(0, first));
  const step = course.steps[index]!;
  const go = (next: number) => {
    setStage(next);
    requestAnimationFrame(() => document.getElementById('stage-heading')?.focus());
  };
  const nextStep = status.done.findIndex((done, i) => !done && i > index);
  return <section aria-labelledby="program-heading">
    <h2 id="program-heading" tabIndex={-1}>Module {index + 1}. {step.title}</h2>
    <p className="coding-concept">{step.concept}</p>
    <p className="coding-analogy">{step.analogy}</p>
    {step.syntaxHelp && <details><summary>What do the first two lines mean?</summary><p>{step.syntaxHelp}</p></details>}
    <p className="small muted">Finish all four activities to complete this module. My Learning saves each completed activity in this browser.</p>
    <div className="coding-tabs" role="group" aria-label="Module activities">
      {STAGES.map((name, i) => <button type="button" key={name} disabled={first !== -1 && i > first}
        onClick={() => go(i)} aria-current={i === stage ? 'step' : undefined}>
        {saved.includes(checkpoint(index, i)) ? '✓ ' : ''}{name}
      </button>)}
    </div>
    <Activity key={stage} list={list} stage={stage} step={step} index={index} advance={() => {
      if (stage < STAGES.length - 1) go(stage + 1);
      else onOpen(nextStep < 0 ? status.step : nextStep);
    }} finished={status.finished} />
  </section>;
}

interface ActivityProps {
  list: string;
  stage: number;
  step: Exercise;
  index: number;
  finished: boolean;
  advance: () => void;
}

function Activity({ list, stage, step, index, finished, advance }: ActivityProps) {
  const update = useProgressUpdate();
  const nextLine = useRef<HTMLButtonElement>(null);
  const advanceButton = useRef<HTMLButtonElement>(null);
  const { input, prediction, practice, bug } = step;
  const [value, setValue] = useState(input.initial);
  const [choice, setChoice] = useState<number>();
  const [frame, setFrame] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const predicting = stage === 0;
  const debugging = stage === 3;
  const choices = predicting ? prediction.choices : bug.fixes.map(fix => fix.line);
  const answer = predicting ? prediction.correct : bug.correct;
  const selectedRepair = debugging && choice !== undefined ? bug.fixes[choice] : undefined;
  const repaired = debugging && choice === answer;
  const trace = step.run(value, debugging && !repaired);
  const last = trace.frames.length - 1;
  const atEnd = frame === last;
  const passed = predicting ? choice === answer : atEnd && (
    stage === 1 || (stage === 2 && value === practice.value) || repaired
  );
  // No arbitrary code execution. The learner manipulates only bounded inputs
  // and source-line options. Each repair must run before it earns credit.
  useEffect(() => {
    if (passed) update(p => markChecklistItem(p, list, checkpoint(index, stage), new Date()));
  }, [passed, update, list, index, stage]);

  useEffect(() => {
    if (!playing || atEnd) return;
    const timer = window.setTimeout(() => {
      setFrame(frame + 1);
      if (frame + 1 === last) setPlaying(false);
    }, 1450 / speed);
    return () => window.clearTimeout(timer);
  }, [frame, playing, speed, atEnd, last]);

  const move = (i: number) => { setPlaying(false); setFrame(i); };
  const setInput = (n: number) => {
    if (!Number.isInteger(n) || n < input.min || n > input.max) return;
    move(-1);
    setValue(n);
  };

  const prompt = [
    'What will the program do?',
    'Follow the instructions in order',
    'Change the input and test it',
    repaired ? 'Check the repaired program' : 'Find and fix a mistake',
  ][stage];
  const instruction = [
    prediction.question,
    'Start with Next line. The highlighted line is the instruction you just ran. Watch the values and the output until you reach the end.',
    practice.task,
    repaired ? 'Your replacement is in the code. Run it to the end to verify the result.' : bug.task + ' Run the faulty version first, then choose a repair.',
  ][stage];
  const feedback = [prediction.why, 'The trace shows the order in which the instructions ran. A line can run more than once or be skipped.', practice.why, selectedRepair?.feedback][stage];

  return <div className="coding-activity" data-testid="code-activity" data-stage={stage}>
    <h3 id="stage-heading" tabIndex={-1}>{prompt}</h3>
    <p>{instruction}</p>
    {stage === 2 && <div className="coding-input">
      <label htmlFor="code-input">{input.label} <strong aria-hidden="true">{value}</strong></label>
      <div>
        <button type="button" className="btn" aria-label="Decrease input" disabled={value === input.min} onClick={() => setInput(value - 1)}>−</button>
        <div className="coding-range">
          <input type="range" id="code-input" value={value} min={input.min} max={input.max}
            aria-valuetext={input.valueText(value)} onChange={event => setInput(event.currentTarget.valueAsNumber)} />
          <RangeEndpoints min={input.min} max={input.max} />
        </div>
        <button type="button" className="btn" aria-label="Increase input" disabled={value === input.max} onClick={() => setInput(value + 1)}>+</button>
      </div>
    </div>}
    <TraceView trace={trace} frame={frame} predicting={predicting} />
    {!predicting && <div className="coding-controls">
      <button type="button" className="btn btn--primary" ref={nextLine} disabled={atEnd} onClick={() => move(frame + 1)}>Next line</button>
      <button type="button" className="btn" disabled={frame < 0} onClick={() => move(frame - 1)}>Previous</button>
      <button type="button" className="btn" disabled={atEnd} onClick={() => setPlaying(p => !p)}>{playing ? 'Pause' : 'Play'}</button>
      <select aria-label="Playback speed" value={speed} onChange={e => setSpeed(Number(e.currentTarget.value))}>
        {[0.5, 1, 2].map(n => <option key={n} value={n}>{n}×</option>)}
      </select>
      <button type="button" className="btn" disabled={atEnd} onClick={() => move(last)}>Run to end</button>
      <button type="button" className="btn" onClick={() => move(-1)}>Restart</button>
    </div>}
    {debugging && !repaired && <details><summary>Show a hint</summary><p>{bug.hint}</p></details>}
    {(predicting || (debugging && atEnd && !repaired)) &&
      <div className="coding-choices" role="group" aria-label={predicting ? 'Choose your prediction' : 'Choose a replacement line'}>
        {choices.map((item, i) =>
          <button key={item} type="button" aria-pressed={i === choice} disabled={passed} onClick={() => {
            setChoice(i);
            if (i === answer) {
              if (debugging) move(-1);
              requestAnimationFrame(() => (debugging ? nextLine : advanceButton).current?.focus());
            }
          }}>{predicting ? item : <code>{item}</code>}</button>)}
      </div>}
    <div role="status">
      {choice !== undefined && choice !== answer && <p className="coding-feedback try-again">
        {predicting ? 'Try again. Follow the starting value and check what the final instruction asks the program to show.' : <>Try a different line. {selectedRepair?.feedback}</>}
      </p>}
      {stage === 2 && atEnd && !passed && <p className="coding-feedback try-again">Try setting the input to {practice.value} and run it again.</p>}
      {repaired && !passed && <p className="coding-feedback">Repair applied. Run the changed code to verify it.</p>}
      {passed && <p className="coding-feedback"><strong>{debugging ? 'Module complete. ' : 'Correct. '}</strong>{feedback}</p>}
    </div>
    {passed && <div className="coding-advance">
      {debugging && <p>{step.takeaway}</p>}
      {debugging && finished ? <p><strong>Foundations complete.</strong> <Link to="/my-learning">View saved progress</Link></p>
        : <button type="button" className="btn btn--primary" ref={advanceButton} onClick={advance}>
          {debugging ? 'Next module' : 'Continue to ' + STAGES[stage + 1]} →
        </button>}
    </div>}
  </div>;
}

function TraceView({ trace, frame, predicting }: { trace: Trace; frame: number; predicting: boolean }) {
  const current = trace.frames[frame];
  const before = trace.frames[frame - 1];
  const entries = Object.entries(current?.vars ?? {});
  return <div className="coding-trace">
    <div className="coding-listing">
      <div className="coding-bar"><span>Code</span><span>Browser simulation</span></div>
      <ol aria-label="Program listing">
        {trace.lines.map((text, i) => <li key={i}
          aria-current={current?.line === i + 1 ? 'step' : undefined}>
          <span aria-hidden="true">{i + 1}</span><code>{text || ' '}</code>
        </li>)}
      </ol>
    </div>
    {!predicting && <>
      <div className="coding-state">
        <div className="coding-bar">Values in memory</div>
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
