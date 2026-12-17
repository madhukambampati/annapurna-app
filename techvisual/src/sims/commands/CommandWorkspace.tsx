import { Activity, useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Terminal } from '../../components/Terminal';
import type { CommandLab, ManualMode, PracticeMode } from '../../data/commandLabs';
import type { Lab } from '../../data/labs';
import { completePractice } from '../../platform/progress/model';
import { useProgressUpdate } from '../../platform/progress/store';
import { demonstration, freshAttempt, RUN_LIMIT, submit, undo, type Attempt, type Frame } from './engine';
import { LabResetScope } from '../shared/LabResetControls';
import type { CommandPlan } from './plan';

export interface CommandLabProps {
  lab: Lab;
  mode?: PracticeMode;
}

interface Presentation<W> {
  plan: CommandPlan<W>;
  Scene: ComponentType<{ world: W }>;
}

interface Props<W> extends Presentation<W> {
  id: CommandLab;
  mode?: PracticeMode;
  children: ReactNode;
}

/** Suspend effects (especially the Kubernetes clock) without dropping the real lab session. */
export function CommandWorkspace<W>({ id, plan, Scene, mode, children }: Props<W>) {
  const [runs, setRuns] = useState<Partial<Record<ManualMode, Attempt<W>>>>({});
  const update = useProgressUpdate();
  return (
    <>
      <Activity mode={mode ? 'hidden' : 'visible'}>
        <LabResetScope onReset={clear => { if (clear) setRuns({}); }}>{children}</LabResetScope>
      </Activity>
      {mode === 'watch' && <Playback plan={plan} Scene={Scene} />}
      {mode && mode !== 'watch' && (
        <Manual key={mode} mode={mode} Scene={Scene} plan={plan} attempt={runs[mode] ?? freshAttempt(plan)}
          change={next => {
            setRuns(prev => ({ ...prev, [mode]: next }));
            if (next.current.passed === plan[mode].steps.length) {
              update(p => completePractice(p, id, mode, new Date()));
            }
          }} />
      )}
    </>
  );
}

function Meter({ passed, total }: { passed: number; total: number }) {
  return <div className="cmd-meter" data-testid="practice-progress">
    <span>{passed} of {total}</span>
    <span className="cmd-meter__track" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => <span key={i} data-filled={i < passed} />)}
    </span>
  </div>;
}

function ScenePanel<W>({ Scene, frame }: Pick<Presentation<W>, 'Scene'> & { frame: Frame<W> }) {
  const result = frame.feedback;
  return <div className="cmd-observe">
    <div className="cmd-scene" data-testid="practice-scene">
      <span className="cmd-label">Simulation state</span>
      <Scene world={frame.world} />
    </div>
    <div role="status" aria-atomic="true" data-testid="practice-feedback" data-kind={result?.kind}>
      {result && <>
        <strong>{result.kind === 'success' ? 'What changed' : result.kind === 'error' ? 'Command failed' : 'Check the result'}</strong>
        <p>{result.message}</p>
      </>}
    </div>
  </div>;
}

export function Playback<W>({ plan, Scene }: Presentation<W>) {
  const frames = useMemo(() => demonstration(plan), [plan]);
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const controls = useRef<HTMLDivElement>(null);
  const exercise = plan.guided;
  const frame = frames[position]!;
  const end = position === frames.length - 1;
  const step = exercise.steps[position - 1];
  useEffect(() => {
    if (!playing || end) return;
    const timer = window.setTimeout(() => setPosition(position + 1), 6500);
    return () => window.clearTimeout(timer);
  }, [end, playing, position]);

  function seek(next: number, play = false) {
    if (window.matchMedia?.('(max-width: 51.99rem)').matches) {
      controls.current?.scrollIntoView?.({ block: 'start' });
    }
    setPlaying(play);
    setPosition(next);
  }
  return <section className="cmd-work" aria-labelledby="watch-heading" data-mode="watch" data-testid="command-workshop">
    <div className="cmd-top">
      <h2 id="watch-heading">{exercise.title}</h2>
      <Meter passed={frame.passed} total={exercise.steps.length}/>
    </div>
    <p>{exercise.brief}</p>
    <div className="cmd-grid">
      <div className="cmd-operate">
        <div className="cmd-controls" ref={controls}>
          <button className="btn btn--small" onClick={() => seek(position - 1)} disabled={!position}>Previous</button>
          <button className="btn btn--small btn--primary" onClick={() => {
            if (end) seek(1, true);
            else if (playing) setPlaying(false);
            else seek(position + 1, true);
          }}>{end ? 'Replay' : playing ? 'Pause' : 'Play'}</button>
          <button className="btn btn--small" disabled={end} onClick={() => seek(position + 1)}>Next step</button>
          <button className="btn btn--small btn--quiet" disabled={!position && !playing} onClick={() => seek(0)}>Restart</button>
        </div>
        {step ? <>
          <h3>{step.goal}</h3>
          <p>{step.why}</p>
          <code className="cmd-example">{step.example}</code>
          <Terminal practice readOnly state={frame.term} onRun={() => {}} label="Demonstration" />
        </> : <>
          <h3>Before the first command</h3>
          <p>{plan.concept}</p>
          <p>Choose Play to watch the commands run or Next step to move at your own pace.</p>
        </>}
      </div>
      <ScenePanel frame={frame} Scene={Scene}/>
    </div>
    {end && frame.passed === exercise.steps.length && <div className="cmd-finish">
      <p>{exercise.takeaway}</p>
      <Link to="#guided" className="btn btn--primary">Type it yourself</Link>
    </div>}
  </section>;
}

interface ManualProps<W> extends Presentation<W> {
  mode: ManualMode;
  attempt: Attempt<W>;
  change: (next: Attempt<W>) => void;
}

function Manual<W>({ mode, attempt, plan, Scene, change }: ManualProps<W>) {
  const [generation, setGeneration] = useState(0);
  const grid = useRef<HTMLDivElement>(null);
  const submitted = useRef(false);
  const frame = attempt.current;
  const guided = mode === 'guided';
  const exercise = plan[mode];
  const step = exercise.steps[frame.passed];
  const limited = attempt.count >= RUN_LIMIT;
  useEffect(() => {
    if (!submitted.current) return;
    submitted.current = false;
    // Put the new result and the next prompt together on a phone. Do not steal
    // the keyboard from someone editing a command or replaying a saved run.
    if (window.matchMedia?.('(max-width: 51.99rem)').matches) {
      grid.current?.scrollIntoView?.({ block: 'start' });
    }
  }, [frame]);
  const restore = (next: Attempt<W>) => {
    setGeneration(g => g + 1);
    change(next);
  };
  return <section className="cmd-work" aria-labelledby="practice-heading" data-mode={mode} data-testid="command-workshop">
    <div className="cmd-top">
      <h2 id="practice-heading">{exercise.title}</h2>
      <Meter passed={frame.passed} total={exercise.steps.length} />
    </div>
    {guided && frame.passed === 0 && <p>{plan.concept}</p>}
    <p>{exercise.brief}</p>
    <div className="cmd-grid" ref={grid}>
      <div className="cmd-operate">
        <div aria-live="polite" aria-atomic="true">
          {step ? <h3 id="practice-goal">Step {frame.passed + 1} · {step.goal}</h3> :
            <h3 className="ok-text">{guided ? 'Guided practice complete' : 'Challenge complete'}</h3>}
        </div>
        {guided && step && <>
          <p>{step.why}</p>
          <code className="cmd-example" data-testid="practice-example">{step.example}</code>
        </>}
        {step && !limited && <p className="small muted">{guided
          ? 'Type the example in the terminal. Press Enter or Run.'
          : 'Work from memory. Enter one command at a time.'} Tab completes a command name. Press Tab again to leave the field.</p>}
        {limited && step && <p role="status">This run reached the {RUN_LIMIT} command limit. Restart to try again.</p>}
        <Terminal key={generation} practice readOnly={!step || limited}
          completions={['help', 'clear', ...plan.completions]}
          label="Command practice" prompt={plan.sim.prompt(frame.world)} state={frame.term}
          onRun={line => {
            submitted.current = true;
            change(submit(plan, exercise, attempt, line));
          }} />
        <div className="cmd-controls">
          {step && <button className="btn btn--small" disabled={!attempt.undo.length}
            onClick={() => restore(undo(attempt))}>Undo last command</button>}
          <button className="btn btn--small btn--quiet" onClick={() => restore(freshAttempt(plan))}>Restart exercise</button>
        </div>
      </div>
      <ScenePanel frame={frame} Scene={Scene}/>
    </div>
    {!step && <div className="cmd-finish">
      <p>{exercise.takeaway}</p>
      <Link to={guided ? '#challenge' : '#full'} className="btn btn--primary">
        {guided ? 'Try the challenge' : 'Open the full lab'}
      </Link>
    </div>}
    <p className="small muted">Finished exercises appear in My Learning. Practice commands clear when you leave this lab or reload.
      Full lab tasks and XP are tracked separately.</p>
  </section>;
}
