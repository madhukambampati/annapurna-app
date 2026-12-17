import { useEffect, useState, type ReactNode } from 'react';
import { Terminal } from '../../components/Terminal';
import type { Lab } from '../../data/labs';
import { completeLabTask } from '../../platform/progress/model';
import { useProgress, useProgressUpdate } from '../../platform/progress/store';
import { emptyTerminal, runLine, type TerminalState } from '../../platform/terminal/terminal';
import type { LabSim } from './labSim';
import { LabResetControls } from './LabResetControls';
import { LabLaunch } from './LabLaunch';

interface State<W> {
  world: W;
  term: TerminalState;
  commands: string[];
  generation: number;
  warning?: string;
}

type Snapshot<W> =
  | { load: () => W | undefined; save: (world: W) => void }
  | { restore: () => { world: W; term: TerminalState } | 'invalid' | undefined;
      save: (world: W, term: TerminalState) => boolean; clear: () => boolean };

/**
 * Shared page body for terminal labs: a status panel drawn from the simulated
 * world, a terminal wired to the simulation, the task list (checked after every
 * change) and the list of simplifications. Each lab supplies a pure `LabSim`.
 */
export function TerminalLab<W>({ lab, sim, panel, panelTitle, snapshot }: { snapshot?: Snapshot<W>; lab: Lab; sim: LabSim<W>; panel: (world: W) => ReactNode; panelTitle: string }) {
  const session = snapshot && 'restore' in snapshot ? snapshot : undefined;
  const [state, setState] = useState<State<W>>(() => {
    const restored = session?.restore();
    if (restored && restored !== 'invalid') return { ...restored, commands: [], generation: 0 };
    return {
      world: (snapshot && 'load' in snapshot ? snapshot.load() : undefined) ?? sim.initial(),
      term: emptyTerminal(sim.banner), commands: [], generation: 0,
      warning: restored === 'invalid' ? 'The saved simulation could not be read. You have a fresh workspace. Running a command will replace the unreadable copy.' : undefined,
    };
  });
  // Simulators return immutable worlds. Undo retains only recent in-memory
  // frames, separate from earned credit and the single saved workspace.
  const [undoStack, setUndoStack] = useState<State<W>[]>([]);
  const [prefill, setPrefill] = useState<{ line: string }>();
  const [undone, setUndone] = useState(false);
  const undo = () => {
    const previous = undoStack.at(-1);
    if (!previous) return;
    const saved = session?.save(previous.world, previous.term);
    setUndoStack(undoStack.slice(0, -1));
    setPrefill(undefined);
    setUndone(true);
    setState({
      ...previous, generation: state.generation + 1,
      warning: saved === false ? 'The command was undone here, but the earlier state could not be saved.' : undefined,
    });
  };
  const reset = () => {
    setUndoStack([]);
    setUndone(false);
    setPrefill(undefined);
    const cleared = session?.clear();
    setState({
      world: sim.initial(), term: emptyTerminal(sim.banner), commands: [], generation: state.generation + 1,
      warning: cleared === false ? 'The simulation was reset here, but the browser could not remove its saved copy. It may return on reload.' : undefined,
    });
  };
  const run = (input: string) => {
    const line = input.trim();
    if (!line) return;
    setUndoStack([...undoStack.slice(-19), state]);
    setUndone(false);
    setPrefill(undefined);
    let world = state.world;
    const term = runLine(
      state.term,
      input,
      (argv) => {
        const r = sim.run(world, argv);
        world = r.world;
        return { lines: r.lines, ...(r.error ? { error: true } : {}) };
      },
      sim.prompt(state.world),
      sim.raw ?? false,
      sim.suggestions(state.world),
    );
    // Full sessions are written only in response to a command. Mounting a
    // fresh or unreadable workspace must never replace the saved one.
    const saved = session?.save(world, term);
    setState({
      ...state, world, term, commands: [...state.commands, line].slice(-300),
      warning: saved === false ? 'The latest simulation changes could not be saved here. A reload may restore an earlier version.' : undefined,
    });
  };
  useEffect(() => { if (snapshot && 'load' in snapshot) snapshot.save(state.world); }, [state.world, snapshot]);
  const progress = useProgress();
  const update = useProgressUpdate();
  const done = progress.labs[lab.id]?.tasks ?? [];

  useEffect(() => {
    if (undone || (session && !state.commands.length)) return;
    const ids = lab.tasks.map((t) => t.id);
    for (const t of lab.tasks) {
      if (sim.checks[t.id]?.(state.world, state.commands)) update((p) => completeLabTask(p, lab.id, t.id, ids, new Date()));
    }
  }, [state.world, state.commands, lab, sim, update, session, undone]);

  return (
    <div className="lab" data-testid={`${lab.id}-lab`}>
      <div className="lab__grid">
        <section className="panel" aria-labelledby="lab-panel-heading">
          <div className="lab__bar">
            <h2 id="lab-panel-heading">{panelTitle}</h2>
          </div>
          {panel(state.world)}
          {state.warning && <p className="notice" role="alert">{state.warning}</p>}
          {session && lab.id !== 'git' && (
            <p className="small muted">This browser saves the simulation and recent terminal history. Use sample data only. Reset clears this workspace.</p>
          )}
          {session && done.some(id => !sim.checks[id]?.(state.world, state.commands)) && (
            <p className="small" data-testid="prior-task-credit">Some Done tasks reflect an earlier attempt. Their results are no longer in this workspace. You can practise them again without losing earned credit.</p>
          )}
          <div className="lab__controls">
            <LabResetControls labId={lab.id} label="Reset the simulation" onReset={reset} hasProgress={done.length > 0} />
          </div>
        </section>
        <section className="lab__terminal" aria-labelledby="terminal-heading">
          <h2 id="terminal-heading">Terminal</h2>
          <LabLaunch labId={lab.id} onInsert={line => setPrefill({ line })} />
          <Terminal
            key={state.generation}
            prefill={prefill}
            state={state.term}
            onRun={run}
            prompt={sim.prompt(state.world)}
            label={sim.terminalLabel}
            suggestions={sim.suggestions(state.world)}
          />
          <button type="button" className="btn btn--small btn--quiet" data-testid="lab-undo" disabled={!undoStack.length} onClick={undo}>
            Undo last command
          </button>
          <span role="status" className="small muted">{undone && ' Command undone. Earned tasks still count.'}</span>
        </section>
      </div>
      <LabTasks lab={lab} done={done} independent />
      <section aria-labelledby="simplified-heading">
        <h2 id="simplified-heading">What this simulation simplifies</h2>
        <ul>{sim.simplifications.map((s) => <li key={s}>{s}</li>)}</ul>
      </section>
    </div>
  );
}

export function LabTasks({ lab, done, independent }: { lab: Lab; done: readonly string[]; independent?: boolean }) {
  return (
    <section className="panel" aria-labelledby="tasks-heading">
      <h2 id="tasks-heading">
        Tasks <span className="muted">({done.length} of {lab.tasks.length} done)</span>
      </h2>
      {independent && <p>The order below is a guide. Each task is checked separately, so you can earn credit for independent tasks in any order. Some tasks need changes from an earlier one.</p>}
      <ol className="lab-tasks" data-testid="lab-tasks">
        {lab.tasks.map((t) => {
          const ok = done.includes(t.id);
          return (
            <li key={t.id} className={ok ? 'lab-task lab-task--done' : 'lab-task'} data-task={t.id} data-done={ok}>
              <p className="lab-task__title">
                <span className={`badge ${ok ? 'badge--ok' : 'badge--muted'}`}>{ok ? 'Done' : 'To do'}</span> <strong>{t.title}</strong>
              </p>
              <p>{t.detail}</p>
              <Hints hints={t.hints} />
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Hints({ hints }: { hints: readonly string[] }) {
  const [shown, setShown] = useState(0);
  return (
    <div className="hints">
      {hints.slice(0, shown).map((h, i) => (
        <p key={i} className="hint">
          <strong>Hint {i + 1}:</strong> {h}
        </p>
      ))}
      {shown < hints.length && (
        <button type="button" className="btn btn--small btn--quiet" onClick={() => setShown(shown + 1)}>
          {shown === 0 ? 'Show a hint' : 'Show another hint'}
        </button>
      )}
    </div>
  );
}
